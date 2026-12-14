'use client';

import { useState, useRef, useEffect } from 'react';
import { BookmarkCheck, Sparkles } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { Progress } from '@/components/ui/progress';
import { createClient } from '@/lib/supabase/client';
import { MODELS, type ModelKey } from '@/lib/openrouter';
import { TUTOR_SYSTEM } from '@/lib/prompts';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { useXp } from '@/hooks/useXp';
import { t } from '@/lib/i18n';
import { notify } from '@/lib/toast';
import type { ChatMessage } from '@/types';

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

  const handleSaveAsNote = async (content: string) => {
    try {
      if (!user) {
        notify.warning('Sign in to save notes to your account');
        return;
      }
      const firstLine = content
        .split('\n')
        .map((l) => l.replace(/^#+\s*|\*\*/g, '').trim())
        .find(Boolean);
      const title = (firstLine || 'AI Tutor Note').slice(0, 80);

      const supabase = createClient();
      const { error } = await supabase.from('notes').insert({
        user_id: user.id,
        title,
        content_text: content,
        content_json: [{ type: 'paragraph', content }],
        tags: ['ai-tutor'],
      });
      if (error) throw error;

      await awardXp('NOTE_CREATED');
      notify.success('Saved to Study Notes! (+15 XP)', {
        icon: <BookmarkCheck className="h-5 w-5 text-[#10B981]" />,
      });
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Could not save note');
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
      notify.success(`Generated ${data.mcqs?.length ?? 5} MCQs! Go to Practice to solve them.`, {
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
            onSaveAsNote={handleSaveAsNote}
            onGenerateQuiz={handleGenerateQuiz}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={sendMessage} disabled={streaming} />
    </div>
  );
}
