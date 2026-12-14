import { createClient } from '@supabase/supabase-js';
import { v2 as cloudinary } from 'cloudinary';
import { CURATED_TOPIC_STUDY } from '../lib/studyPlan';

interface WikiPage {
  title: string;
  extract?: string;
  thumbnail?: { source: string };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchWikiForTopic(query: string): Promise<{
  images: Array<{ url: string; caption: string }>;
  pdfs: Array<{ title: string; url: string }>;
  summary: string;
}> {
  try {
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(query)}` +
      `&gsrlimit=5&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=720` +
      `&exintro=1&explaintext=1&exsentences=4&format=json&origin=*`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'MPPSCPrepArena/1.0 (https://mppsc-prep-arena.vercel.app)',
      },
    });
    if (!res.ok) return { images: [], pdfs: [], summary: '' };

    const json = (await res.json()) as { query?: { pages?: Record<string, WikiPage> } };
    const pages = Object.values(json.query?.pages ?? {});

    const images = pages
      .filter(
        (p) =>
          p.thumbnail?.source &&
          !p.thumbnail.source.toLowerCase().endsWith('.svg') &&
          !p.thumbnail.source.toLowerCase().includes('emblem')
      )
      .slice(0, 2)
      .map((p) => ({ url: p.thumbnail!.source, caption: p.title }));

    const pdfs = pages.slice(0, 2).map((p) => ({
      title: `${p.title} (Wikipedia PDF)`,
      url: `https://en.wikipedia.org/api/rest_v1/page/pdf/${encodeURIComponent(
        p.title.replace(/\s+/g, '_')
      )}`,
    }));

    const summary = pages
      .map((p) => p.extract)
      .filter(Boolean)
      .slice(0, 2)
      .join('\n\n');

    return { images, pdfs, summary };
  } catch {
    return { images: [], pdfs: [], summary: '' };
  }
}

async function uploadImageToCloudinary(
  imageUrl: string,
  publicId: string
): Promise<string> {
  try {
    const res = await cloudinary.uploader.upload(imageUrl, {
      folder: 'mppsc-topics',
      public_id: publicId,
      overwrite: true,
      resource_type: 'image',
    });
    return res.secure_url;
  } catch {
    return imageUrl;
  }
}

async function generateDetailedNotes(
  topicName: string,
  topicNameHi: string,
  subjectName: string,
  wikiSummary: string
): Promise<{ notes_en: string; notes_hi: string }> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (apiKey) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-lite',
          temperature: 0.3,
          max_tokens: 1500,
          messages: [
            {
              role: 'user',
              content: `You are an expert MPPSC State Service Prelims 2027 faculty. Write comprehensive, exam-focused study notes for:
Topic: "${topicName}" (Hindi: "${topicNameHi}")
Subject: "${subjectName}"

Return ONLY a valid JSON object (no markdown fences) with keys "notes_en" and "notes_hi":
- "notes_en": Rich Markdown with ### Overview, ### Key Facts, Dates, Articles & Personalities (8-12 bullet points with bold key terms), and ### MPPSC Prelims Traps & MP Linkage (2-3 bullets).
- "notes_hi": Rich Markdown in Hindi (Devanagari) with ### मुख्य बिंदु and 6-8 exam-focused bullet points.`,
            },
          ],
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const raw = (json.choices?.[0]?.message?.content ?? '')
          .replace(/```json\s*|\s*```/g, '')
          .trim();
        const parsed = JSON.parse(raw) as { notes_en?: string; notes_hi?: string };
        if (parsed.notes_en && parsed.notes_en.length > 200) {
          return {
            notes_en: parsed.notes_en,
            notes_hi: parsed.notes_hi || `### ${topicNameHi}\n\n${parsed.notes_en}`,
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  return {
    notes_en: `### ${topicName}\n\n${wikiSummary || `Detailed study guide for **${topicName}** (${subjectName}).`}\n\n### Exam Key Points\n- Understand core concepts, constitutional/historical timelines, and Madhya Pradesh examples.`,
    notes_hi: `### ${topicNameHi}\n\n- **${subjectName}** के अंतर्गत **${topicNameHi}** के मुख्य बिंदु, तिथियाँ एवं मध्य प्रदेश से जुड़े तथ्य पढ़ें।`,
  };
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error('Missing Supabase env vars');
    process.exit(1);
  }

  const hasCloudinary =
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

  if (hasCloudinary) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
      api_key: process.env.CLOUDINARY_API_KEY?.trim(),
      api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: subjects } = await supabase.from('subjects').select('id, name_en');
  const subjectMap = new Map((subjects ?? []).map((s) => [s.id, s.name_en]));

  const { data: topics, error } = await supabase
    .from('topics')
    .select('id, code, name_en, name_hi, subject_id, study_notes_en, images_json');
  if (error) throw error;

  let updated = 0;
  for (const topic of topics ?? []) {
    const subjectName = subjectMap.get(topic.subject_id) ?? 'MPPSC Prelims';
    const existing = topic.study_notes_en ?? '';
    const isGenericFallback =
      existing.includes('Master core concepts, constitutional/historical timelines') ||
      existing.includes('Understand core concepts, constitutional/historical timelines') ||
      existing.length < 300;
    const hasImages = Array.isArray(topic.images_json) && topic.images_json.length > 0;

    if (!isGenericFallback && hasImages) {
      console.log(`Skipping ${topic.code} (already rich + has images)`);
      continue;
    }

    const curated = CURATED_TOPIC_STUDY[topic.code];
    const query = curated?.wikiQuery ?? `${topic.name_en} ${subjectName} India`;
    const wiki = await fetchWikiForTopic(query);
    await sleep(250);

    const finalImages: Array<{ url: string; caption: string }> = [];
    for (let i = 0; i < wiki.images.length; i++) {
      const img = wiki.images[i];
      const hostedUrl = hasCloudinary
        ? await uploadImageToCloudinary(img.url, `${topic.code}_${i + 1}`)
        : img.url;
      finalImages.push({ url: hostedUrl, caption: img.caption });
    }

    let notes_en = curated?.notes_en ?? '';
    let notes_hi = curated?.notes_hi ?? '';
    if (!notes_en) {
      const gen = await generateDetailedNotes(
        topic.name_en,
        topic.name_hi,
        subjectName,
        wiki.summary
      );
      notes_en = gen.notes_en;
      notes_hi = gen.notes_hi;
    }

    const videos = curated?.videos ?? [
      {
        title: `${topic.name_en} — MPPSC Lecture`,
        youtubeId: '',
        query: `${topic.name_en} MPPSC Prelims`,
      },
    ];

    const pdfs = [...(curated?.pdfs ?? []), ...wiki.pdfs].slice(0, 3);

    const { error: upErr } = await supabase
      .from('topics')
      .update({
        study_notes_en: notes_en,
        study_notes_hi: notes_hi,
        images_json: finalImages.length > 0 ? finalImages : topic.images_json,
        videos_json: videos,
        pdfs_json: pdfs,
      })
      .eq('id', topic.id);

    if (upErr) {
      console.error(`Failed ${topic.code}:`, upErr.message);
    } else {
      updated += 1;
      console.log(`Populated ${topic.code} (${notes_en.length} chars, ${finalImages.length} imgs, ${pdfs.length} pdfs)`);
    }
  }

  console.log(`Done! Updated ${updated} topics with detailed MPPSC content & resources.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
