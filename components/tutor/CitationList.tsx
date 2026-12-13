'use client';

import { ExternalLink } from 'lucide-react';
import type { ChatCitation } from '@/types';

export function CitationList({ citations }: { citations: ChatCitation[] }) {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {citations.map((c, idx) => (
        <a
          key={idx}
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[11px] text-[var(--color-accent-secondary)] hover:border-[var(--color-accent-secondary)]"
        >
          <span className="truncate max-w-[160px]">{c.title}</span>
          <ExternalLink className="h-3 w-3 shrink-0" />
        </a>
      ))}
    </div>
  );
}
