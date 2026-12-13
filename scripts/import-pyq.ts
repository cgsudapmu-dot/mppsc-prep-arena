import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

/**
 * Usage: npx tsx scripts/import-pyq.ts path/to/pyqs.json
 */
async function main() {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error('Usage: tsx scripts/import-pyq.ts <path-to-json>');
    process.exit(1);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error('Missing Supabase credentials in environment');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: subjects } = await supabase.from('subjects').select('id, code');
  const { data: topics } = await supabase.from('topics').select('id, code');
  const subjectMap = new Map((subjects ?? []).map((s) => [s.code, s.id]));
  const topicMap = new Map((topics ?? []).map((t) => [t.code, t.id]));

  const raw = fs.readFileSync(path.resolve(process.cwd(), fileArg), 'utf-8');
  const items = JSON.parse(raw) as Array<{
    subject_code: string;
    topic_code?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    question_en: string;
    question_hi?: string;
    options_en: string[];
    options_hi?: string[];
    correct_index: number;
    explanation_en?: string;
    explanation_hi?: string;
    source?: string;
  }>;

  const payload = items
    .filter((i) => subjectMap.has(i.subject_code))
    .map((i) => ({
      subject_id: subjectMap.get(i.subject_code)!,
      topic_id: i.topic_code ? topicMap.get(i.topic_code) ?? null : null,
      difficulty: i.difficulty ?? 'medium',
      question_en: i.question_en,
      question_hi: i.question_hi ?? null,
      options_en: i.options_en,
      options_hi: i.options_hi ?? null,
      correct_index: i.correct_index,
      explanation_en: i.explanation_en ?? null,
      explanation_hi: i.explanation_hi ?? null,
      source: i.source ?? 'pyq',
      ai_generated: false,
    }));

  const { error } = await supabase.from('mcqs').insert(payload);
  if (error) throw error;
  console.log(`Imported ${payload.length} PYQ MCQs.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
