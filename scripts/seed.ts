import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

interface SeedSubject {
  code: string;
  name_en: string;
  name_hi: string;
  paper: 'I' | 'II';
  unit_no: number;
  icon: string;
  color: string;
  priority: string;
  est_hours: number;
}

interface SeedTopic {
  code: string;
  subject_code: string;
  name_en: string;
  name_hi: string;
  description_en?: string;
  description_hi?: string;
  priority: string;
  est_hours: number;
}

interface SeedMCQ {
  subject_code: string;
  topic_code?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question_en: string;
  question_hi?: string;
  options_en: string[];
  options_hi?: string[];
  correct_index: number;
  explanation_en?: string;
  explanation_hi?: string;
  source?: string;
  ai_generated?: boolean;
}

interface SeedBadge {
  code: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  icon: string;
  condition_json: Record<string, unknown>;
}

interface SeedQuest {
  code: string;
  type: 'daily' | 'weekly';
  description_en: string;
  description_hi: string;
  target: number;
  metric: string;
  reward_xp: number;
  reward_coins: number;
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const seedPath = path.resolve(process.cwd(), '05_SEED_DATA.json');
  const raw = fs.readFileSync(seedPath, 'utf-8');
  const seed = JSON.parse(raw) as {
    subjects: SeedSubject[];
    topics: SeedTopic[];
    mcqs: SeedMCQ[];
    badges: SeedBadge[];
    quests: SeedQuest[];
  };

  console.log('1. Upserting subjects...');
  const { data: subjectRows, error: subErr } = await supabase
    .from('subjects')
    .upsert(seed.subjects, { onConflict: 'code' })
    .select('id, code');
  if (subErr) throw subErr;

  const subjectMap = new Map<string, string>();
  subjectRows?.forEach((s) => subjectMap.set(s.code, s.id));
  console.log(`   Upserted ${subjectMap.size} subjects.`);

  console.log('2. Upserting topics...');
  const topicsPayload = seed.topics.map((t) => {
    const subject_id = subjectMap.get(t.subject_code);
    if (!subject_id) throw new Error(`Unknown subject_code: ${t.subject_code}`);
    return {
      subject_id,
      code: t.code,
      name_en: t.name_en,
      name_hi: t.name_hi,
      description_en: t.description_en ?? null,
      description_hi: t.description_hi ?? null,
      priority: t.priority,
      est_hours: t.est_hours,
    };
  });

  const { data: topicRows, error: topErr } = await supabase
    .from('topics')
    .upsert(topicsPayload, { onConflict: 'code' })
    .select('id, code');
  if (topErr) throw topErr;

  const topicMap = new Map<string, string>();
  topicRows?.forEach((t) => topicMap.set(t.code, t.id));
  console.log(`   Upserted ${topicMap.size} topics.`);

  console.log('3. Inserting MCQs...');
  const { data: existingMcqs } = await supabase.from('mcqs').select('question_en');
  const existingSet = new Set((existingMcqs ?? []).map((m) => m.question_en));

  const mcqsPayload = seed.mcqs
    .filter((m) => !existingSet.has(m.question_en))
    .map((m) => ({
      subject_id: subjectMap.get(m.subject_code)!,
      topic_id: m.topic_code ? topicMap.get(m.topic_code) ?? null : null,
      difficulty: m.difficulty,
      question_en: m.question_en,
      question_hi: m.question_hi ?? null,
      options_en: m.options_en,
      options_hi: m.options_hi ?? null,
      correct_index: m.correct_index,
      explanation_en: m.explanation_en ?? null,
      explanation_hi: m.explanation_hi ?? null,
      source: m.source ?? 'manual',
      ai_generated: m.ai_generated ?? false,
    }));

  if (mcqsPayload.length > 0) {
    const { error: mcqErr } = await supabase.from('mcqs').insert(mcqsPayload);
    if (mcqErr) throw mcqErr;
  }
  console.log(`   Inserted ${mcqsPayload.length} new MCQs.`);

  console.log('4. Upserting badges...');
  const { error: badgeErr } = await supabase
    .from('badges')
    .upsert(seed.badges, { onConflict: 'code' });
  if (badgeErr) throw badgeErr;
  console.log(`   Upserted ${seed.badges.length} badges.`);

  console.log('5. Upserting quests...');
  const { error: questErr } = await supabase
    .from('quests')
    .upsert(seed.quests, { onConflict: 'code' });
  if (questErr) throw questErr;
  console.log(`   Upserted ${seed.quests.length} quests.`);

  console.log('Seed complete!');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
