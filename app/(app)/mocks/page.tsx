'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardCheck, History } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Mock } from '@/types';

export default function MocksPage() {
  const { lang } = useUIStore();
  const [history, setHistory] = useState<Mock[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('mocks')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (data) setHistory(data as Mock[]);
    };
    load();
  }, []);

  const templates = [
    { id: 'paper-1', title: t('paperI', lang), questions: 100, duration: '120 min' },
    { id: 'paper-2', title: t('paperII', lang), questions: 100, duration: '120 min' },
    { id: 'sectional', title: t('sectionalMock', lang), questions: 50, duration: '60 min' },
  ];

  return (
    <div className="space-y-5">
      <h2 className="font-display text-lg font-bold">{t('mocksTitle', lang)}</h2>

      <div className="space-y-3">
        {templates.map((tpl) => (
          <Card key={tpl.id}>
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
                  <h3 className="font-display text-sm font-bold truncate">{tpl.title}</h3>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Badge variant="secondary">{tpl.questions} Q</Badge>
                  <Badge variant="secondary">{tpl.duration}</Badge>
                  <Badge variant="warning">{t('negativeMarking', lang)}</Badge>
                </div>
              </div>
              <Link href={`/mocks/${tpl.id}`}>
                <Button size="sm">{t('start', lang)}</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="space-y-2.5">
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--color-text-secondary)] flex items-center gap-1.5">
          <History className="h-4 w-4" /> {t('pastMocks', lang)}
        </h3>
        {history.length === 0 ? (
          <p className="text-xs text-[var(--color-text-muted)]">No mocks attempted yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map((m) => (
              <Link key={m.id} href={`/mocks/${m.id}/result`}>
                <Card className="hover:border-[var(--color-accent)]">
                  <CardContent className="p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Paper {m.paper_type}</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {new Date(m.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="default">Score: {m.score ?? 0}</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
