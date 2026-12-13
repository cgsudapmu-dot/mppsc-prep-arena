'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ChatWindow } from '@/components/tutor/ChatWindow';
import { Skeleton } from '@/components/shared/Skeleton';
import { createClient } from '@/lib/supabase/client';
import type { ChatMessage } from '@/types';

export default function TutorThreadPage() {
  const { id } = useParams<{ id: string }>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(id !== 'preview');

  useEffect(() => {
    if (id === 'preview') return;
    const load = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from('chat_messages')
          .select('*')
          .eq('thread_id', id)
          .order('created_at', { ascending: true });
        if (data) setMessages(data as ChatMessage[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Skeleton className="h-80 w-full" />;

  return <ChatWindow threadId={id} initialMessages={messages} />;
}
