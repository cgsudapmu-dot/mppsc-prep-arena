'use client';

import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Calendar, Loader2, Newspaper } from 'lucide-react';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { Tabs } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { useUIStore } from '@/store/uiStore';

interface MonthlyItem {
  date: string;
  summary: string;
}

export function CurrentAffairsModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { lang } = useUIStore();
  const [tab, setTab] = useState<'daily' | 'monthly'>('daily');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  });
  const [dailySummary, setDailySummary] = useState('');
  const [monthlyItems, setMonthlyItems] = useState<MonthlyItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);

    if (tab === 'daily') {
      fetch(`/api/study/current-affairs?lang=${lang}&date=${date}`)
        .then((r) => r.json())
        .then((d) => {
          const s = Array.isArray(d.summary) ? d.summary.join('\n') : String(d.summary ?? '');
          setDailySummary(s || 'No current affairs found for this date.');
        })
        .catch(() => setDailySummary('Could not load current affairs.'))
        .finally(() => setLoading(false));
    } else {
      const month = date.slice(0, 7);
      fetch(`/api/study/current-affairs?lang=${lang}&mode=monthly&month=${month}`)
        .then((r) => r.json())
        .then((d) => {
          const items = Array.isArray(d.items)
            ? d.items.map((it: { date: string; summary: string | string[] }) => ({
                date: it.date,
                summary: Array.isArray(it.summary)
                  ? it.summary.join('\n')
                  : String(it.summary ?? ''),
              }))
            : [];
          setMonthlyItems(items);
        })
        .catch(() => setMonthlyItems([]))
        .finally(() => setLoading(false));
    }
  }, [open, tab, date, lang]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <div className="space-y-3 max-h-[80vh] flex flex-col">
        <DialogTitle className="flex items-center gap-2">
          <Newspaper className="h-5 w-5 text-[#DB2777]" />
          <span>MP &amp; India Current Affairs</span>
        </DialogTitle>

        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as 'daily' | 'monthly')}
          tabs={[
            { value: 'daily', label: 'Day-Wise CA' },
            { value: 'monthly', label: 'Monthly Important' },
          ]}
        />

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" />
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-9 min-h-[36px] text-xs"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#DB2777]" />
            </div>
          ) : tab === 'daily' ? (
            <div className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)]/50 p-3 prose prose-sm max-w-none text-xs leading-relaxed">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{dailySummary}</ReactMarkdown>
            </div>
          ) : monthlyItems.length > 0 ? (
            monthlyItems.map((item) => (
              <div
                key={item.date}
                className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-2)]/50 p-3 space-y-1.5"
              >
                <p className="font-display text-xs font-bold text-[#DB2777]">{item.date}</p>
                <div className="prose prose-sm max-w-none text-xs leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.summary}</ReactMarkdown>
                </div>
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-xs text-[var(--color-text-muted)]">
              No saved monthly entries for {date.slice(0, 7)} yet. Open daily CA to save them automatically!
            </p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
