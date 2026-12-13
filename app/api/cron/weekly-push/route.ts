import { NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { createServiceClient } from '@/lib/supabase/server';

function verifyCron(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = req.headers.get('authorization');
  const cronHeader = req.headers.get('x-cron-secret');
  return authHeader === `Bearer ${secret}` || cronHeader === secret;
}

export async function POST(req: Request) {
  if (!verifyCron(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    return NextResponse.json({ error: 'VAPID keys not configured' }, { status: 500 });
  }

  webpush.setVapidDetails(
    process.env.NEXT_PUBLIC_SITE_URL || 'mailto:admin@mppscprep.local',
    publicKey,
    privateKey
  );

  const supabase = createServiceClient();
  const { data: subs } = await supabase
    .from('push_subscriptions')
    .select('endpoint, keys');

  let sent = 0;
  for (const sub of subs ?? []) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: sub.keys as { p256dh: string; auth: string },
        },
        JSON.stringify({
          title: 'MPPSC Prep Arena 🦉',
          body: 'Weekly mock quest is live! 100 XP up for grabs.',
          url: '/mocks',
        })
      );
      sent += 1;
    } catch {
      // Ignore expired subscriptions
    }
  }

  return NextResponse.json({ sent });
}
