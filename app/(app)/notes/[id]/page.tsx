'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import { Pin, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NoteEditor = dynamic(
  () => import('@/components/notes/NoteEditor').then((m) => m.NoteEditor),
  { ssr: false }
);
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';
import type { Note } from '@/types';

export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { lang } = useUIStore();
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('notes').select('*').eq('id', id).single();
        if (data) setNote(data as Note);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSave = async (payload: {
    title: string;
    content_json: unknown[];
    content_text: string;
    tags: string[];
  }) => {
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('notes').update(payload).eq('id', id);
      if (error) throw error;
      toast.success('Note updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async () => {
    if (!note) return;
    const supabase = createClient();
    const next = !note.is_pinned;
    const { error } = await supabase.from('notes').update({ is_pinned: next }).eq('id', id);
    if (!error) {
      setNote({ ...note, is_pinned: next });
      toast.success(next ? 'Pinned' : 'Unpinned');
    }
  };

  const handleDelete = async () => {
    const supabase = createClient();
    await supabase.from('notes').delete().eq('id', id);
    toast.success('Note deleted');
    router.push('/notes');
  };

  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!note) return <p className="text-sm text-[var(--color-text-secondary)]">Note not found.</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={togglePin}>
          <Pin className="h-4 w-4" />
          <span>{note.is_pinned ? 'Unpin' : 'Pin'}</span>
        </Button>
        <Button variant="destructive" size="sm" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <NoteEditor
        initialTitle={note.title}
        initialContent={note.content_json}
        initialTags={note.tags}
        onSave={handleSave}
        saving={saving}
      />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('delete', lang)}
        description="Are you sure you want to delete this note?"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
