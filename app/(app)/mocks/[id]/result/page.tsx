'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MockResult } from '@/components/mocks/MockResult';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import type { Mock } from '@/types';

export default function MockResultPage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useUIStore();
  const [mock, setMock] = useState<Mock | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('mocks').select('*').eq('id', id).single();
        if (data) setMock(data as Mock);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Skeleton className="h-80 w-full" />;
  if (!mock) return <p className="text-sm text-[var(--color-text-secondary)]">Result not found.</p>;

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-bold">{t('mockResult', lang)}</h2>
      <MockResult mock={mock} />
    </div>
  );
}
