import { createClient } from '@supabase/supabase-js';
import { CURATED_TOPIC_STUDY } from '../lib/studyPlan';

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error('Missing Supabase env vars');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: topics, error } = await supabase
    .from('topics')
    .select('id, code, name_en, name_hi, subject_id');
  if (error) throw error;

  let updated = 0;
  for (const topic of topics ?? []) {
    const curated = CURATED_TOPIC_STUDY[topic.code];
    const notes_en =
      curated?.notes_en ??
      `### ${topic.name_en}\n\n- **Prelims Focus**: Master core concepts, constitutional/historical timelines, and Madhya Pradesh linkages for **${topic.name_en}**.\n- **Action**: Read carefully, record short notes in your own words, and practice topic MCQs to reach 80%+ mastery.`;
    const notes_hi =
      curated?.notes_hi ??
      `### ${topic.name_hi}\n\n- **प्रारंभिक परीक्षा सारांश**: **${topic.name_hi}** के मुख्य तथ्य, वर्ष, अनुच्छेद एवं मध्य प्रदेश संदर्भ तैयार करें।`;

    const videos = curated?.videos ?? [
      {
        title: `${topic.name_en} — MPPSC Lecture`,
        youtubeId: '',
        query: `${topic.name_en} MPPSC Prelims`,
      },
    ];
    const pdfs = curated?.pdfs ?? [];

    const { error: upErr } = await supabase
      .from('topics')
      .update({
        study_notes_en: notes_en,
        study_notes_hi: notes_hi,
        videos_json: videos,
        pdfs_json: pdfs,
      })
      .eq('id', topic.id);

    if (!upErr) updated += 1;
  }

  console.log(`Updated study content for ${updated} topics.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
