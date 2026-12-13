'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Pencil, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { useXp } from '@/hooks/useXp';
import { useStreak } from '@/hooks/useStreak';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';
import type { Subject, Topic } from '@/types';

export default function SubjectDetailPage() {
  const { subject: subjectCode } = useParams<{ subject: string }>();
  const { lang } = useUIStore();
  const { awardXp } = useXp();
  const { touchStreak } = useStreak();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [studiedIds, setStudiedIds] = useState<Set<string>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [estHours, setEstHours] = useState('2.0');
  const [priority, setPriority] = useState<'very_high' | 'high' | 'medium' | 'low'>('high');

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: sub } = await supabase
        .from('subjects')
        .select('*')
        .eq('code', subjectCode)
        .single();
      if (sub) {
        setSubject(sub as Subject);
        const { data: top } = await supabase
          .from('topics')
          .select('*')
          .eq('subject_id', sub.id)
          .order('code');
        if (top) setTopics(top as Topic[]);
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: prog } = await supabase
          .from('topic_progress')
          .select('topic_id')
          .eq('user_id', user.id)
          .eq('studied', true);
        if (prog) setStudiedIds(new Set(prog.map((p) => p.topic_id)));
      }
    };
    load();
  }, [subjectCode]);

  const markStudied = async (topicId: string) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Sign in to track progress');
      return;
    }

    await supabase.from('topic_progress').upsert(
      {
        user_id: user.id,
        topic_id: topicId,
        studied: true,
        study_minutes: 30,
        last_studied_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,topic_id' }
    );

    setStudiedIds((prev) => new Set(prev).add(topicId));
    await Promise.all([awardXp('TOPIC_STUDIED'), touchStreak()]);
  };

  const openAdd = () => {
    setEditingTopic(null);
    setNameEn('');
    setNameHi('');
    setEstHours('2.0');
    setPriority('high');
    setModalOpen(true);
  };

  const openEdit = (topic: Topic) => {
    setEditingTopic(topic);
    setNameEn(topic.name_en);
    setNameHi(topic.name_hi);
    setEstHours(String(topic.est_hours));
    setPriority(topic.priority);
    setModalOpen(true);
  };

  const saveTopic = async () => {
    if (!subject || !nameEn.trim()) {
      toast.error('Topic name is required');
      return;
    }
    const supabase = createClient();
    const payload = {
      subject_id: subject.id,
      name_en: nameEn.trim(),
      name_hi: nameHi.trim() || nameEn.trim(),
      est_hours: Number(estHours) || 2.0,
      priority,
    };

    if (editingTopic) {
      const { data, error } = await supabase
        .from('topics')
        .update(payload)
        .eq('id', editingTopic.id)
        .select('*')
        .single();
      if (error) {
        toast.error(error.message);
        return;
      }
      setTopics((prev) => prev.map((t) => (t.id === editingTopic.id ? (data as Topic) : t)));
      toast.success('Topic updated');
    } else {
      const code = `${subject.code.slice(0, 4)}_${Date.now().toString().slice(-4)}`;
      const { data, error } = await supabase
        .from('topics')
        .insert({ ...payload, code })
        .select('*')
        .single();
      if (error) {
        toast.error(error.message);
        return;
      }
      setTopics((prev) => [...prev, data as Topic]);
      toast.success('Topic added');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {subject && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{subject.icon}</span>
            <div>
              <h2 className="font-display text-lg font-bold">
                {lang === 'hi' ? subject.name_hi : subject.name_en}
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Paper {subject.paper} · Unit {subject.unit_no} · {subject.est_hours}h
              </p>
            </div>
          </div>
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            <span>Add Topic</span>
          </Button>
        </div>
      )}

      <div className="space-y-2.5">
        {topics.map((topic) => {
          const isStudied = studiedIds.has(topic.id);
          return (
            <Card key={topic.id}>
              <CardContent className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">
                      {lang === 'hi' ? topic.name_hi : topic.name_en}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge variant="secondary">{topic.est_hours}h</Badge>
                      <Badge variant="outline">{topic.priority.replace('_', ' ')}</Badge>
                    </div>
                  </div>
                  {isStudied && (
                    <CheckCircle2 className="h-5 w-5 text-[var(--color-success)] shrink-0" />
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={isStudied ? 'secondary' : 'default'}
                    disabled={isStudied}
                    onClick={() => markStudied(topic.id)}
                  >
                    {isStudied ? t('studied', lang) : t('markStudied', lang)}
                  </Button>
                  <Link href={`/mcqs?subjectId=${subject?.id ?? 'all'}`}>
                    <Button size="sm" variant="outline">
                      {t('startQuiz', lang)}
                    </Button>
                  </Link>
                  <Link href="/notes">
                    <Button size="sm" variant="ghost">
                      {t('viewNotes', lang)}
                    </Button>
                  </Link>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(topic)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogTitle>{editingTopic ? 'Update Topic' : 'Add Topic'}</DialogTitle>
        <div className="mt-4 space-y-3">
          <Input
            placeholder="Topic name (English)"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
          />
          <Input
            placeholder="Topic name (Hindi)"
            value={nameHi}
            onChange={(e) => setNameHi(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              step="0.5"
              placeholder="Est. hours"
              value={estHours}
              onChange={(e) => setEstHours(e.target.value)}
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as typeof priority)}
              className="min-h-[44px] rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm"
            >
              <option value="very_high">Very High</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <Button className="w-full" onClick={saveTopic}>
            {t('save', lang)}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
