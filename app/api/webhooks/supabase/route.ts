import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const header = req.headers.get('x-webhook-secret');
  if (secret && header !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await req.json().catch(() => ({}));
  return NextResponse.json({ received: true, type: payload?.type ?? 'unknown' });
}
