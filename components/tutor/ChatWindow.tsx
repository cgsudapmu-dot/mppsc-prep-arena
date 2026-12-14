'use client';

import { useState, useRef, useEffect } from 'react';
import { BookmarkCheck, Folder, Sparkles } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { MCQSession } from '@/components/mcqs/MCQSession';
import { createClient } from '@/lib/supabase/client';
import { MODELS, type ModelKey } from '@/lib/openrouter';
import { TUTOR_SYSTEM } from '@/lib/prompts';
import { DAY_PLANS } from '@/lib/studyPlan';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { useXp } from '@/hooks/useXp';
import { t } from '@/lib/i18n';
import { notify } from '@/lib/toast';
import type { ChatMessage, MCQ } from '@/types';

const DEFAULT_FOLDERS = ['MP History & Culture', 'MP Geography', 'Indian Polity'];

export function ChatWindow({
  threadId,
  initialMessages = [],
}: {
  threadId: string;
  initialMessages?: ChatMessage[];
}) {
  const { lang, activeSubjectCode, activeTopicCode } = useUIStore();
  const { user, profile } = useAuthStore();
  const { awardXp } = useXp();
  const [messages, setMessages] = useState<
    Array<Pick<ChatMessage, 'role' | 'content' | 'citations'>>
  >(initialMessages);
  const [modelKey, setModelKey] = useState<ModelKey>('fast');
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Save as Note modal state
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [noteContentToSave, setNoteContentToSave] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [folders, setFolders] = useState<string[]>(DEFAULT_FOLDERS);
  const [selectedFolder, setSelectedFolder] = useState<string>('__open__');
  const [newFolderName, setNewFolderName] = useState('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [savingNote, setSavingNote] = useState(false);

  // Generated Quiz Popup state
  const [quizPopupMcqs, setQuizPopupMcqs] = useState<MCQ[] | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const tokenUsed = profile?.token_used_month ?? 0;
  const tokenCap = profile?.token_budget_month ?? 500000;
  const budgetPct = Math.min(100, Math.round((tokenUsed / Math.max(1, tokenCap)) * 100));

  const sendMessage = async (text: string) => {
    const nextMessages = [
      ...messages,
      { role: 'user' as const, content: text, citations: [] },
    ];
    setMessages([...nextMessages, { role: 'assistant', content: '', citations: [] }]);
    setStreaming(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId,
          model: MODELS[modelKey],
          systemPrompt: TUTOR_SYSTEM(
            lang,
            activeSubjectCode ?? undefined,
            activeTopicCode ?? undefined
          ),
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Chat request failed');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No response stream');
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (typeof delta === 'string') {
              accumulated += delta;
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = {
                  role: 'assistant',
                  content: accumulated,
                  citations: [],
                };
                return copy;
              });
            }
          } catch {
            // ignore partial JSON
          }
        }
      }
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to send message');
      setMessages(nextMessages);
    } finally {
      setStreaming(false);
    }
  };

  const openSaveModal = (content: string) => {
    const firstLine = content
      .split('\n')
      .map((l) => l.replace(/^#+\s*|\*\*/g, '').trim())
      .find(Boolean);
    setNoteTitle((firstLine || 'AI Tutor Note').slice(0, 80));
    setNoteContentToSave(content);
    setNewFolderName('');
    setSelectedFolder('__open__');
    setSelectedDay('');

    const prefix = user?.id ? `mppsc_notes_org_${user.id}` : 'mppsc_notes_org_guest';
    try {
      const savedFolders = localStorage.getItem(`${prefix}_folders`);
      if (savedFolders) setFolders(JSON.parse(savedFolders));
    } catch {
      // ignore
    }
    setSaveModalOpen(true);
  };

  const confirmSaveNote = async () => {
    setSavingNote(true);
    try {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        notify.warning('Please sign in first to save notes.');
        return;
      }

      const tags = ['ai-tutor'];
      let subject_id: string | null = null;
      let topic_id: string | null = null;

      if (selectedDay) {
        tags.push(`day-${selectedDay}`);
        const plan = DAY_PLANS.find((d) => d.day === Number(selectedDay));
        const primaryCode = plan?.topicCodes[0];
        if (primaryCode) {
          const { data: topicRow } = await supabase
            .from('topics')
            .select('id, subject_id')
            .eq('code', primaryCode)
            .maybeSingle();
          if (topicRow) {
            topic_id = topicRow.id;
            subject_id = topicRow.subject_id;
          }
        }
      }

      const { data: inserted, error } = await supabase
        .from('notes')
        .insert({
          user_id: authUser.id,
          subject_id,
          topic_id,
          title: noteTitle.trim() || 'AI Tutor Note',
          content_text: noteContentToSave,
          content_json: [{ type: 'paragraph', content: noteContentToSave }],
          tags,
        })
        .select('id')
        .single();

      if (error) throw error;

      // Save folder placement if selected or newly created
      const prefix = `mppsc_notes_org_${authUser.id}`;
      let targetFolder: string | null = null;
      if (selectedFolder === '__new__' && newFolderName.trim()) {
        targetFolder = newFolderName.trim();
        const nextFolders = Array.from(new Set([...folders, targetFolder]));
        localStorage.setItem(`${prefix}_folders`, JSON.stringify(nextFolders));
      } else if (selectedFolder !== '__open__' && selectedFolder !== '__new__') {
        targetFolder = selectedFolder;
      }

      if (targetFolder && inserted?.id) {
        const existingMap = JSON.parse(
          localStorage.getItem(`${prefix}_map`) || '{}'
        ) as Record<string, string>;
        existingMap[inserted.id] = targetFolder;
        localStorage.setItem(`${prefix}_map`, JSON.stringify(existingMap));
      }

      setSaveModalOpen(false);
      await awardXp('NOTE_CREATED');
      notify.success(
        targetFolder
          ? `Saved to "${targetFolder}"! (+15 XP)`
          : 'Saved to Study Notes! (+15 XP)',
        {
          icon: <BookmarkCheck className="h-5 w-5 text-[#10B981]" />,
        }
      );
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Could not save note');
    } finally {
      setSavingNote(false);
    }
  };

  const handleGenerateQuiz = async (content: string) => {
    try {
      notify.info('Generating 5 MCQs from this answer...');
      const res = await fetch('/api/ai/generate-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: content, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Quiz generation failed');
      const mcqs = (data.mcqs ?? []) as MCQ[];
      if (mcqs.length === 0) throw new Error('No MCQs returned');

      setQuizPopupMcqs(mcqs);
      notify.success(`Generated ${mcqs.length} MCQs & saved to Quizzes!`, {
        icon: <Sparkles className="h-5 w-5 text-[#8B5CF6]" />,
      });
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Could not generate MCQs');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {t('tokenBudget', lang)}: {tokenUsed.toLocaleString()} /{' '}
            {tokenCap.toLocaleString()}
          </span>
          <select
            value={modelKey}
            onChange={(e) => setModelKey(e.target.value as ModelKey)}
            className="min-h-[36px] rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2 text-xs"
          >
            <option value="fast">{t('modelFast', lang)}</option>
            <option value="smart">{t('modelSmart', lang)}</option>
            <option value="search">{t('modelSearch', lang)}</option>
            <option value="vision">{t('modelVision', lang)}</option>
          </select>
        </div>
        <Progress
          value={budgetPct}
          className="h-1.5"
          indicatorClassName={
            budgetPct >= 100
              ? 'bg-[var(--color-danger)]'
              : budgetPct >= 80
              ? 'bg-[var(--color-warning)]'
              : 'bg-[var(--color-accent)]'
          }
        />
      </div>

      <div className="min-h-[360px] max-h-[58vh] overflow-y-auto space-y-3 pr-1">
        {messages.length === 0 && (
          <div className="py-12 text-center text-sm text-[var(--color-text-secondary)]">
            <div className="mb-2 text-3xl">🦉</div>
            <p>{t('panditjiGreeting', lang)}</p>
          </div>
        )}
        {messages.map((m, idx) => (
          <MessageBubble
            key={idx}
            message={m}
            onSaveAsNote={openSaveModal}
            onGenerateQuiz={handleGenerateQuiz}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={sendMessage} disabled={streaming} />

      {/* Save as Note Modal (Folder / New Folder / Day Topic) */}
      <Dialog open={saveModalOpen} onOpenChange={setSaveModalOpen}>
        <DialogTitle className="flex items-center gap-2">
          <Folder className="h-5 w-5 text-[var(--color-accent)]" />
          <span>Save to Study Notes</span>
        </DialogTitle>
        <div className="mt-4 space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">
              Note Title
            </label>
            <Input
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">
              Save Location (Folder or Open)
            </label>
            <select
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm"
            >
              <option value="__open__">Open (Ungrouped Notes)</option>
              {folders.map((f) => (
                <option key={f} value={f}>
                  Folder: {f}
                </option>
              ))}
              <option value="__new__">+ Create New Folder...</option>
            </select>
          </div>

          {selectedFolder === '__new__' && (
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New folder name (e.g. MP Polity)"
            />
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">
              Link to Study Day / Topic (Optional)
            </label>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm"
            >
              <option value="">None</option>
              {DAY_PLANS.slice(0, 70).map((d) => (
                <option key={d.day} value={String(d.day)}>
                  Day {d.day}: {d.title}
                </option>
              ))}
            </select>
          </div>

          <Button className="w-full" disabled={savingNote} onClick={confirmSaveNote}>
            {savingNote ? 'Saving...' : 'Save Note (+15 XP)'}
          </Button>
        </div>
      </Dialog>

      {/* Generated AI Quiz Popup */}
      <Dialog open={quizPopupMcqs !== null} onOpenChange={(o) => !o && setQuizPopupMcqs(null)}>
        {quizPopupMcqs && (
          <div className="space-y-3 max-h-[78vh] overflow-y-auto pr-1">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--color-accent)]" />
              <span>AI Generated Quiz ({quizPopupMcqs.length} Q)</span>
            </DialogTitle>
            <MCQSession
              mcqs={quizPopupMcqs}
              mode="practice"
              onComplete={() => {
                awardXp('QUIZ_COMPLETE');
                notify.success('AI Quiz completed! Saved in Quizzes for future redo.');
              }}
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
