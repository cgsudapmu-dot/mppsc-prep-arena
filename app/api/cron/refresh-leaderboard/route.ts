import { NextResponse } from 'next/server';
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

  const supabase = createServiceClient();
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const weekStart = new Date(now.setDate(diff)).toISOString().split('T')[0];

  const { data: logs } = await supabase
    .from('xp_log')
    .select('user_id, amount')
    .gte('created_at', `${weekStart}T00:00:00Z`);

  const totals = new Map<string, number>();
  for (const row of logs ?? []) {
    totals.set(row.user_id, (totals.get(row.user_id) ?? 0) + row.amount);
  }

  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const payload = sorted.map(([user_id, xp], idx) => ({
    user_id,
    week_start: weekStart,
    xp,
    rank: idx + 1,
  }));

  if (payload.length > 0) {
    const { error } = await supabase
      .from('leaderboard_weekly')
      .upsert(payload, { onConflict: 'user_id,week_start' });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ updated: payload.length, weekStart });
}
