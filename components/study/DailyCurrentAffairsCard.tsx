'use client';

import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CheckCircle2, ExternalLink, Loader2, Newspaper, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUIStore } from '@/store/uiStore';
import { useXp } from '@/hooks/useXp';
import { toast } from 'sonner';

interface CAState {
  date: string;
  summary: string;
  sources: Array<{ title: string; link: string }>;
}

function getYesterdayDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

export function DailyCurrentAffairsCard() {
  const { lang } = useUIStore();
  const { awardXp } = useXp();
  const [data, setData] = useState<CAState | null>(null);
  const [loading, setLoading] = useState(true);
  const [readDone, setReadDone] = useState(false);

  const loadCA = async (force = false) => {
    const targetDate = getYesterdayDate();
    const cacheKey = `mppsc_ca_${targetDate}_${lang}`;
    if (!force && typeof window !== 'undefined') {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setData(JSON.parse(cached) as CAState);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/study/current-affairs?lang=${lang}&date=${targetDate}`);
      const json = (await res.json()) as CAState;
      if (json.summary) {
        setData(json);
        localStorage.setItem(cacheKey, JSON.stringify(json));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (typeof window !== 'undefined') {
      setReadDone(localStorage.getItem(`mppsc_ca_read_${today}`) === '1');
    }
    loadCA();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const markRead = async () => {
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`mppsc_ca_read_${today}`, '1');
    setReadDone(true);
    await awardXp(10, 'CURRENT_AFFAIRS_READ');
    toast.success('Daily Current Affairs completed! +10 XP');
  };

  return (
    <Card className="border-[#DB2777]/30 bg-gradient-to-br from-[#DB2777]/10 via-[var(--color-surface)] to-[var(--color-surface)]">
      <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Newspaper className="h-4 w-4 text-[#DB2777]" />
          <span>Daily Current Affairs (MP + India)</span>
        </CardTitle>
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary">Live</Badge>
          <button
            type="button"
            onClick={() => loadCA(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--color-surface-2)] cursor-pointer"
            aria-label="Refresh Current Affairs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="py-4 flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[#DB2777]" />
            <span>Fetching today&apos;s MP &amp; India headlines...</span>
          </div>
        ) : data ? (
          <>
            <div className="prose prose-sm max-w-none text-xs leading-relaxed text-[var(--color-text-primary)] [&_ul]:space-y-1">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {Array.isArray(data.summary)
                  ? (data.summary as unknown as string[]).join('\n')
                  : String(data.summary ?? '')}
              </ReactMarkdown>
            </div>

            {data.sources.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {data.sources.slice(0, 3).map((s, idx) => (
                  <a
                    key={idx}
                    href={s.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-0.5 text-[10px] text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]"
                  >
                    <span className="truncate max-w-[140px]">{s.title}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                  </a>
                ))}
              </div>
            )}

            <Button
              size="sm"
              variant={readDone ? 'secondary' : 'default'}
              disabled={readDone}
              onClick={markRead}
              className="w-full"
            >
              {readDone ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
                  <span>Read Today (+10 XP)</span>
                </>
              ) : (
                <span>Mark Current Affairs Read (+10 XP)</span>
              )}
            </Button>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
