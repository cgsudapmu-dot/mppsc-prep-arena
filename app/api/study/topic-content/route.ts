import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { chat, MODELS } from '@/lib/openrouter';
import { CURATED_TOPIC_STUDY } from '@/lib/studyPlan';

interface WikiSearchPage {
  title: string;
  extract?: string;
  thumbnail?: { source: string };
}

async function fetchWikimediaImages(query: string): Promise<{
  images: Array<{ url: string; caption: string }>;
  wikiPdfUrl: string | null;
  wikiSummary: string;
}> {
  try {
    const clean = query.replace(/[()]/g, ' ').trim();
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(clean)}` +
      `&gsrlimit=6&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=720` +
      `&exintro=1&explaintext=1&exsentences=5&format=json&origin=*`;

    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return { images: [], wikiPdfUrl: null, wikiSummary: '' };

    const json = (await res.json()) as {
      query?: { pages?: Record<string, WikiSearchPage> };
    };
    const pages = Object.values(json.query?.pages ?? {});
    const images = pages
      .filter(
        (p) =>
          p.thumbnail?.source &&
          !p.thumbnail.source.toLowerCase().endsWith('.svg') &&
          !p.thumbnail.source.toLowerCase().includes('emblem')
      )
      .slice(0, 4)
      .map((p) => ({
        url: p.thumbnail!.source,
        caption: p.title,
      }));

    const firstTitle = pages[0]?.title;
    const wikiPdfUrl = firstTitle
      ? `https://en.wikipedia.org/api/rest_v1/page/pdf/${encodeURIComponent(firstTitle.replace(/\s+/g, '_'))}`
      : null;

    const wikiSummary = pages
      .map((p) => p.extract)
      .filter(Boolean)
      .slice(0, 2)
      .join('\n\n');

    return { images, wikiPdfUrl, wikiSummary };
  } catch {
    return { images: [], wikiPdfUrl: null, wikiSummary: '' };
  }
}

export async function POST(req: Request) {
  try {
    const {
      topicId,
      topicCode,
      topicName,
      subjectName,
      lang = 'en',
    } = (await req.json()) as {
      topicId?: string;
      topicCode?: string;
      topicName: string;
      subjectName?: string;
      lang?: 'en' | 'hi';
    };

    if (!topicName) {
      return NextResponse.json({ error: 'topicName is required' }, { status: 400 });
    }

    const service =
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
        ? createServiceClient()
        : null;

    // 1. Check persisted database content first for instant loading
    if (service && topicId) {
      const { data: existing } = await service
        .from('topics')
        .select('study_notes_en, study_notes_hi, images_json, videos_json, pdfs_json')
        .eq('id', topicId)
        .maybeSingle();

      const cachedNote =
        lang === 'hi'
          ? existing?.study_notes_hi || existing?.study_notes_en
          : existing?.study_notes_en;

      const isPlaceholder =
        cachedNote?.includes('Master core concepts, constitutional/historical timelines') ?? false;

      if (cachedNote && cachedNote.trim().length > 40 && !isPlaceholder) {
        return NextResponse.json({
          content: cachedNote,
          images: existing?.images_json ?? [],
          videos: existing?.videos_json ?? [],
          pdfs: existing?.pdfs_json ?? [],
          source: 'database',
        });
      }
    }

    const curated = topicCode ? CURATED_TOPIC_STUDY[topicCode] : undefined;
    const searchQuery = curated?.wikiQuery ?? `${topicName} ${subjectName ?? 'India'}`;
    const { images, wikiPdfUrl, wikiSummary } = await fetchWikimediaImages(searchQuery);

    let notesEn = curated?.notes_en ?? '';
    let notesHi = curated?.notes_hi ?? '';

    if (!notesEn && process.env.OPENROUTER_API_KEY) {
      try {
        const prompt = `Write comprehensive, exam-focused MPPSC State Service Prelims 2027 study notes for the topic "${topicName}" (Subject: ${subjectName ?? 'General Studies'}).
Structure with:
### Overview
### Key Facts, Dates, Articles & Personalities (bullet points)
### Madhya Pradesh Linkage / Prelims Traps`;

        const aiRes = await chat({
          model: MODELS.fast,
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          maxTokens: 1100,
        });
        const aiJson = await aiRes.json();
        notesEn = aiJson.choices?.[0]?.message?.content ?? '';
      } catch {
        // Fallback below
      }
    }

    if (!notesEn) {
      notesEn = wikiSummary
        ? `### ${topicName}\n\n${wikiSummary}\n\n**MPPSC Prelims Focus**: Review key facts, timelines, constitutional articles, and Madhya Pradesh linkages for **${topicName}**, then add your own notes before practicing MCQs.`
        : `### ${topicName}\n\n- **Subject**: ${subjectName ?? 'MPPSC Prelims'}\n- Study core concepts, timelines, and Madhya Pradesh examples for **${topicName}**.\n- Create your own short notes in the next step to reinforce retention.`;
    }

    const videos = curated?.videos ?? [
      {
        title: `${topicName} — MPPSC Lecture Search`,
        youtubeId: '',
        query: `${topicName} MPPSC Prelims`,
      },
    ];

    const pdfs = curated?.pdfs ?? (wikiPdfUrl ? [{ title: `${topicName} Reference PDF`, url: wikiPdfUrl }] : []);

    // 2. Persist into Supabase topics table for fast future loads & offline DB availability
    if (service && topicId) {
      await service
        .from('topics')
        .update({
          study_notes_en: notesEn,
          study_notes_hi: notesHi || null,
          images_json: images,
          videos_json: videos,
          pdfs_json: pdfs,
        })
        .eq('id', topicId);
    }

    return NextResponse.json({
      content: lang === 'hi' && notesHi ? notesHi : notesEn,
      images,
      videos,
      pdfs,
      source: curated ? 'curated' : 'generated',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load topic content';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { topicId, type, title, url } = (await req.json()) as {
      topicId: string;
      type: 'pdf' | 'video';
      title: string;
      url: string;
    };

    if (!topicId || !title || !url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const service = createServiceClient();
    const { data: existing } = await service
      .from('topics')
      .select('videos_json, pdfs_json')
      .eq('id', topicId)
      .single();

    if (type === 'pdf') {
      const list = Array.isArray(existing?.pdfs_json) ? existing.pdfs_json : [];
      const next = [...list, { title, url }];
      await service.from('topics').update({ pdfs_json: next }).eq('id', topicId);
      return NextResponse.json({ pdfs: next });
    } else {
      const ytMatch = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
      const youtubeId = ytMatch?.[1] ?? '';
      const list = Array.isArray(existing?.videos_json) ? existing.videos_json : [];
      const next = [...list, { title, youtubeId, url }];
      await service.from('topics').update({ videos_json: next }).eq('id', topicId);
      return NextResponse.json({ videos: next });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to attach resource';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
