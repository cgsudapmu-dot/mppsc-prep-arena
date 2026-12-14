import { NextResponse } from 'next/server';
import { chat, MODELS } from '@/lib/openrouter';

interface WikiSearchPage {
  title: string;
  extract?: string;
  thumbnail?: { source: string };
}

async function fetchWikipediaImagesAndSummary(query: string): Promise<{
  images: Array<{ url: string; caption: string }>;
  wikiSummary: string;
}> {
  try {
    const clean = query.replace(/[()]/g, ' ').trim();
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(clean)}` +
      `&gsrlimit=5&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=720` +
      `&exintro=1&explaintext=1&exsentences=4&format=json&origin=*`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return { images: [], wikiSummary: '' };

    const json = (await res.json()) as {
      query?: { pages?: Record<string, WikiSearchPage> };
    };
    const pages = Object.values(json.query?.pages ?? {});
    const images = pages
      .filter((p) => p.thumbnail?.source)
      .slice(0, 4)
      .map((p) => ({
        url: p.thumbnail!.source,
        caption: p.title,
      }));

    const wikiSummary = pages
      .map((p) => p.extract)
      .filter(Boolean)
      .slice(0, 2)
      .join('\n\n');

    return { images, wikiSummary };
  } catch {
    return { images: [], wikiSummary: '' };
  }
}

export async function POST(req: Request) {
  try {
    const { topicName, subjectName, lang = 'en' } = (await req.json()) as {
      topicName: string;
      subjectName?: string;
      lang?: 'en' | 'hi';
    };

    if (!topicName) {
      return NextResponse.json({ error: 'topicName is required' }, { status: 400 });
    }

    const searchQuery = `${topicName} ${subjectName ?? 'Madhya Pradesh India'}`;
    const { images, wikiSummary } = await fetchWikipediaImagesAndSummary(searchQuery);

    let studyContent = '';

    if (process.env.OPENROUTER_API_KEY) {
      try {
        const prompt =
          lang === 'hi'
            ? `MPPSC प्रारंभिक परीक्षा 2027 के लिए "${topicName}" (${subjectName ?? ''}) पर संक्षिप्त, परीक्षा-उपयोगी अध्ययन सामग्री लिखें। मुख्य तथ्य, वर्ष/अनुच्छेद, और मध्य प्रदेश से जुड़े उदाहरण बुलेट पॉइंट्स में दें।`
            : `Write crisp, high-yield MPPSC Prelims 2027 study notes for "${topicName}" (${subjectName ?? ''}). Include:
1. Core Overview (2-3 lines)
2. Key Facts, Dates, Articles & Personalities (5-7 bullets)
3. MP-Specific / Prelims Trap Alerts (2-3 bullets)`;

        const aiRes = await chat({
          model: MODELS.fast,
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          maxTokens: 900,
        });
        const aiJson = await aiRes.json();
        studyContent = aiJson.choices?.[0]?.message?.content ?? '';
      } catch {
        // Fallback below
      }
    }

    if (!studyContent) {
      studyContent = wikiSummary
        ? `### ${topicName}\n\n${wikiSummary}\n\n**Exam Focus**: Review key timelines, constitutional provisions, and Madhya Pradesh facts related to **${topicName}**, then add your own short notes below before taking the topic MCQs.`
        : `### ${topicName}\n\n- **Subject**: ${subjectName ?? 'MPPSC Prelims'}\n- Focus on core definitions, historical/geographical facts, and Madhya Pradesh-specific linkage.\n- Summarize key points in your own words in the next step to lock in memory and boost mastery!`;
    }

    return NextResponse.json({
      content: studyContent,
      images,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load topic content';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
