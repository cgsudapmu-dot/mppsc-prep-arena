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
  const today = new Date().toISOString().split('T')[0];

  const { data: users } = await supabase.from('profiles').select('id');
  const { data: dailyPool } = await supabase
    .from('quests')
    .select('id')
    .eq('type', 'daily');

  if (!users || !dailyPool || dailyPool.length === 0) {
    return NextResponse.json({ assigned: 0 });
  }

  let assigned = 0;
  for (const user of users) {
    const shuffled = [...dailyPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const rows = shuffled.map((q) => ({
      user_id: user.id,
      quest_id: q.id,
      date: today,
      progress: 0,
      completed: false,
    }));

    const { error } = await supabase
      .from('daily_quests')
      .upsert(rows, { onConflict: 'user_id,quest_id,date', ignoreDuplicates: true });
    if (!error) assigned += rows.length;
  }

  return NextResponse.json({ assigned, date: today });
}
