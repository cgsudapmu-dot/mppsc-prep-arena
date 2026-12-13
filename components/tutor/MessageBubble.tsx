'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookmarkPlus, Sparkles } from 'lucide-react';
import { CitationList } from './CitationList';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { ChatMessage } from '@/types';

export function MessageBubble({
  message,
  onSaveAsNote,
  onGenerateQuiz,
}: {
  message: Pick<ChatMessage, 'role' | 'content' | 'citations'>;
  onSaveAsNote?: (content: string) => void;
  onGenerateQuiz?: (content: string) => void;
}) {
  const { lang } = useUIStore();
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex flex-col', isUser ? 'items-end' : 'items-start')}>
      <div
        className={cn(
          'max-w-[88%] rounded-[var(--radius-card)] px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-[var(--color-accent)] text-white'
            : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]'
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {!isUser && message.citations && message.citations.length > 0 && (
        <CitationList citations={message.citations} />
      )}

      {!isUser && message.content && (
        <div className="mt-1.5 flex items-center gap-2">
          {onSaveAsNote && (
            <button
              type="button"
              onClick={() => onSaveAsNote(message.content)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 text-[11px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <BookmarkPlus className="h-3 w-3" />
              <span>{t('saveAsNote', lang)}</span>
            </button>
          )}
          {onGenerateQuiz && (
            <button
              type="button"
              onClick={() => onGenerateQuiz(message.content)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 text-[11px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-[var(--color-accent)]" />
              <span>{t('generateQuizFromThis', lang)}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
