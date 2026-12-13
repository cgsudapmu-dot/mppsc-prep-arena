'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bot, Plus, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/EmptyState';
import { createClient } from '@/lib/supabase/client';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';
import type { ChatThread } from '@/types';

export default function TutorPage() {
  const router = useRouter();
  const { lang } = useUIStore();
  const [threads, setThreads] = useState<ChatThread[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('chat_threads')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setThreads(data as ChatThread[]);
    };
    load();
  }, []);

  const createNewChat = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push('/tutor/preview');
      return;
    }

    const { data, error } = await supabase
      .from('chat_threads')
      .insert({ user_id: user.id, title: 'New Chat' })
      .select('id')
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }
    router.push(`/tutor/${data.id}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <Bot className="h-5 w-5 text-[var(--color-accent)]" />
          {t('tutorTitle', lang)}
        </h2>
        <Button size="sm" onClick={createNewChat}>
          <Plus className="h-4 w-4" />
          <span>{t('newChat', lang)}</span>
        </Button>
      </div>

      {threads.length === 0 ? (
        <EmptyState
          title={t('tutorTitle', lang)}
          description={t('panditjiGreeting', lang)}
          actionLabel={t('newChat', lang)}
          onAction={createNewChat}
        />
      ) : (
        <div className="space-y-2">
          {threads.map((th) => (
            <Link key={th.id} href={`/tutor/${th.id}`}>
              <Card className="hover:border-[var(--color-accent)]">
                <CardContent className="p-3.5 flex items-center gap-3">
                  <MessageSquare className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{th.title}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {new Date(th.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
