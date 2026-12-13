'use client';

import Link from 'next/link';
import { Pin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Note } from '@/types';

export function NoteCard({ note }: { note: Note }) {
  return (
    <Link href={`/notes/${note.id}`}>
      <Card className="transition hover:border-[var(--color-accent)]">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-sm font-semibold line-clamp-1">
              {note.title || 'Untitled Note'}
            </h3>
            {note.is_pinned && (
              <Pin className="h-4 w-4 shrink-0 text-[var(--color-reward-gold)]" />
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
            {note.content_text || 'Empty note...'}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {note.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary">
                #{tag}
              </Badge>
            ))}
            <span className="ml-auto text-[11px] text-[var(--color-text-muted)]">
              {new Date(note.updated_at).toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
