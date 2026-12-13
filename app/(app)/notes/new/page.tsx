'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

const NoteEditor = dynamic(
  () => import('@/components/notes/NoteEditor').then((m) => m.NoteEditor),
  { ssr: false }
);
import { createClient } from '@/lib/supabase/client';
import { useXp } from '@/hooks/useXp';
import { useStreak } from '@/hooks/useStreak';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';

export default function NewNotePage() {
  const router = useRouter();
  const { lang } = useUIStore();
  const { awardXp } = useXp();
  const { touchStreak } = useStreak();
  const [saving, setSaving] = useState(false);

  const handleSave = async (payload: {
    title: string;
    content_json: unknown[];
    content_text: string;
    tags: string[];
  }) => {
    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error('Please sign in to save notes');
        return;
      }

      const { data, error } = await supabase
        .from('notes')
        .insert({
          user_id: user.id,
          ...payload,
        })
        .select('id')
        .single();

      if (error) throw error;

      await Promise.all([awardXp('NOTE_CREATED'), touchStreak()]);
      toast.success('Note saved!');
      router.push(`/notes/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-bold">{t('newNote', lang)}</h2>
      <NoteEditor onSave={handleSave} saving={saving} />
    </div>
  );
}
