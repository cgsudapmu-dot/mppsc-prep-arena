'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Subject } from '@/types';

export default function SyllabusPage() {
  const { lang } = useUIStore();
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('subjects')
        .select('*')
        .order('paper')
        .order('unit_no');
      if (data) setSubjects(data as Subject[]);
    };
    load();
  }, []);

  const paperI = subjects.filter((s) => s.paper === 'I');
  const paperII = subjects.filter((s) => s.paper === 'II');

  const renderGroup = (title: string, items: Subject[]) => (
    <section className="space-y-2.5">
      <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
        {title}
      </h3>
      <div className="space-y-2">
        {items.map((s) => (
          <Link key={s.id} href={`/syllabus/${s.code}`}>
            <Card className="overflow-hidden hover:border-[var(--color-accent)]">
              <div
                className="flex items-center justify-between gap-3 p-3.5 border-l-4"
                style={{ borderLeftColor: s.color }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{s.icon}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      Unit {s.unit_no}: {lang === 'hi' ? s.name_hi : s.name_en}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">{s.est_hours}h</Badge>
                      <Badge variant="outline">{s.priority.replace('_', ' ')}</Badge>
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <div className="space-y-5">
      <h2 className="font-display text-lg font-bold">{t('syllabusTitle', lang)}</h2>
      {subjects.length === 0 ? (
        <Card>
          <CardContent className="p-4 text-sm text-[var(--color-text-secondary)]">
            Run database migrations and <code>npm run seed</code> to populate all 12 MPPSC Prelims subjects and 65 topics.
          </CardContent>
        </Card>
      ) : (
        <>
          {renderGroup('Paper I — General Studies', paperI)}
          {renderGroup('Paper II — CSAT & Hindi', paperII)}
        </>
      )}
    </div>
  );
}
