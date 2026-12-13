'use client';

import { NoteCard } from './NoteCard';
import { EmptyState } from '@/components/shared/EmptyState';
import type { Note } from '@/types';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { useRouter } from 'next/navigation';

export function NoteList({ notes }: { notes: Note[] }) {
  const { lang } = useUIStore();
  const router = useRouter();

  if (notes.length === 0) {
    return (
      <EmptyState
        title={t('notesTitle', lang)}
        description={t('noNotesEmpty', lang)}
        actionLabel={t('newNote', lang)}
        onAction={() => router.push('/notes/new')}
      />
    );
  }

  const pinned = notes.filter((n) => n.is_pinned);
  const others = notes.filter((n) => !n.is_pinned);

  return (
    <div className="space-y-4">
      {pinned.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            {t('pinnedNotes', lang)}
          </h3>
          <div className="grid gap-2.5">
            {pinned.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        </div>
      )}

      {others.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            {t('allNotes', lang)}
          </h3>
          <div className="grid gap-2.5">
            {others.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
