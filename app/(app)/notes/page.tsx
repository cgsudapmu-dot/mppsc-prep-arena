'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NoteList } from '@/components/notes/NoteList';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Note } from '@/types';

export default function NotesPage() {
  const { lang } = useUIStore();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('notes')
          .select('*')
          .order('is_pinned', { ascending: false })
          .order('updated_at', { ascending: false });
        if (data) setNotes(data as Note[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags)));
  const filtered = notes.filter((n) => {
    const matchesQuery =
      !query.trim() ||
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.content_text.toLowerCase().includes(query.toLowerCase());
    const matchesTag = !selectedTag || n.tags.includes(selectedTag);
    return matchesQuery && matchesTag;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">{t('notesTitle', lang)}</h2>
        <Link href="/notes/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            <span>{t('newNote', lang)}</span>
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-[var(--color-text-muted)]" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search', lang)}
          className="pl-9"
        />
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setSelectedTag(null)} className="cursor-pointer">
            <Badge variant={!selectedTag ? 'default' : 'secondary'}>{t('all', lang)}</Badge>
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className="cursor-pointer"
            >
              <Badge variant={selectedTag === tag ? 'default' : 'secondary'}>
                #{tag}
              </Badge>
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <NoteList notes={filtered} />
      )}
    </div>
  );
}
