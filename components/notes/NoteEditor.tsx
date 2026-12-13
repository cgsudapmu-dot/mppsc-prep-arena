'use client';

import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import { useEffect, useState } from 'react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import { Sparkles, Loader2, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TagPicker } from './TagPicker';
import { PhotoUploader } from '@/components/photos/PhotoUploader';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';
import type { PartialBlock } from '@blocknote/core';

export function NoteEditor({
  initialTitle = '',
  initialContent = [],
  initialTags = [],
  onSave,
  saving = false,
}: {
  initialTitle?: string;
  initialContent?: unknown[];
  initialTags?: string[];
  onSave: (payload: {
    title: string;
    content_json: unknown[];
    content_text: string;
    tags: string[];
  }) => Promise<void>;
  saving?: boolean;
}) {
  const { lang } = useUIStore();
  const [title, setTitle] = useState(initialTitle);
  const [tags, setTags] = useState<string[]>(initialTags);
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiOutput, setAiOutput] = useState<string | null>(null);

  const editor = useCreateBlockNote({
    initialContent:
      Array.isArray(initialContent) && initialContent.length > 0
        ? (initialContent as PartialBlock[])
        : undefined,
  });

  useEffect(() => {
    setTitle(initialTitle);
  }, [initialTitle]);

  const extractPlainText = async () => {
    const md = await editor.blocksToMarkdownLossy(editor.document);
    return md;
  };

  const handleSave = async () => {
    const content_text = await extractPlainText();
    await onSave({
      title: title.trim() || 'Untitled Note',
      content_json: editor.document as unknown[],
      content_text,
      tags,
    });
  };

  const runAiAction = async (
    action: 'summarize' | 'generate-mcqs' | 'explain-simpler' | 'translate'
  ) => {
    setAiLoading(action);
    try {
      const text = await extractPlainText();
      if (!text.trim()) {
        toast.error('Write some note content first');
        return;
      }
      const res = await fetch(`/api/ai/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI request failed');

      if (action === 'generate-mcqs') {
        toast.success(`Generated ${data.mcqs?.length ?? 5} MCQs!`);
        setAiOutput(JSON.stringify(data.mcqs, null, 2));
      } else {
        setAiOutput(data.result);
        toast.success('AI response ready');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI action failed');
    } finally {
      setAiLoading(null);
    }
  };

  const handleExportMd = async () => {
    const md = await extractPlainText();
    const blob = new Blob([`# ${title}\n\n${md}`], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'note').toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportMd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const blocks = await editor.tryParseMarkdownToBlocks(text);
    editor.replaceBlocks(editor.document, blocks);
    toast.success('Markdown imported');
  };

  return (
    <div className="space-y-4">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t('noteTitlePlaceholder', lang)}
        className="text-base font-display font-bold"
      />

      <TagPicker tags={tags} onChange={setTags} />

      <div className="flex flex-wrap items-center gap-2">
        <PhotoUploader
          onUploaded={({ url, ocrText }) => {
            const tail = editor.document[editor.document.length - 1];
            editor.insertBlocks(
              [
                {
                  type: 'paragraph',
                  content: `[Image](${url})`,
                },
                ...(ocrText
                  ? [{ type: 'paragraph' as const, content: `OCR: ${ocrText}` }]
                  : []),
              ],
              tail,
              'after'
            );
          }}
        />
      </div>

      <div className="min-h-[260px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 overflow-hidden">
        <BlockNoteView editor={editor} theme="dark" />
      </div>

      {/* AI Actions Bar */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={aiLoading !== null}
          onClick={() => runAiAction('summarize')}
        >
          {aiLoading === 'summarize' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
          )}
          <span>{t('summarize', lang)}</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={aiLoading !== null}
          onClick={() => runAiAction('generate-mcqs')}
        >
          {aiLoading === 'generate-mcqs' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
          )}
          <span>{t('generateMcqs', lang)}</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={aiLoading !== null}
          onClick={() => runAiAction('explain-simpler')}
        >
          <span>{t('explainSimpler', lang)}</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={aiLoading !== null}
          onClick={() => runAiAction('translate')}
        >
          <span>{t('translateEnHi', lang)}</span>
        </Button>

        <Button type="button" variant="outline" size="sm" onClick={handleExportMd}>
          <Download className="h-4 w-4" />
          <span>{t('exportMarkdown', lang)}</span>
        </Button>

        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] px-3 text-xs font-medium hover:bg-[var(--color-surface-2)]">
          <Upload className="h-4 w-4" />
          <span>{t('importMarkdown', lang)}</span>
          <input
            type="file"
            accept=".md,.txt"
            className="hidden"
            onChange={handleImportMd}
          />
        </label>
      </div>

      {aiOutput && (
        <div className="rounded-[var(--radius-card)] border border-[var(--color-accent)]/40 bg-[var(--color-surface-2)] p-4 text-sm whitespace-pre-wrap">
          {aiOutput}
        </div>
      )}

      <Button className="w-full" disabled={saving} onClick={handleSave}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        <span>{t('save', lang)}</span>
      </Button>
    </div>
  );
}
