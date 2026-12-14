import { NextResponse } from 'next/server';
import { chat, MODELS } from '@/lib/openrouter';

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
}

async function fetchRssHeadlines(query: string): Promise<NewsItem[]> {
  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
      query
    )}&hl=en-IN&gl=IN&ceid=IN:en`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const xml = await res.text();

    const items: NewsItem[] = [];
    const matches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
    for (const m of matches) {
      const block = m[1];
      const title = block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/)?.[1] ||
        block.match(/<title>(.*?)<\/title>/)?.[1] || '';
      const link = block.match(/<link>(.*?)<\/link>/)?.[1] || '';
      const pubDate = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || '';
      if (title) {
        items.push({ title: title.replace(/&amp;/g, '&'), link, pubDate });
      }
      if (items.length >= 6) break;
    }
    return items;
  } catch {
    return [];
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const lang = searchParams.get('lang') === 'hi' ? 'hi' : 'en';

    const [mpNews, indiaNews] = await Promise.all([
      fetchRssHeadlines('Madhya Pradesh government scheme cabinet'),
      fetchRssHeadlines('India PIB policy economy science'),
    ]);

    const combined = [...mpNews.slice(0, 4), ...indiaNews.slice(0, 4)];
    const headlinesText = combined.map((n, i) => `${i + 1}. ${n.title}`).join('\n');

    let summary = '';
    if (process.env.OPENROUTER_API_KEY && combined.length > 0) {
      try {
        const prompt =
          lang === 'hi'
            ? `निम्नलिखित आज की ताज़ा खबरों को MPPSC प्रारंभिक परीक्षा (यूनिट 8 समसामयिकी) के लिए 5 संक्षिप्त बुलेट पॉइंट्स में सारांशित करें:\n\n${headlinesText}`
            : `Summarize these latest headlines into 5 crisp, exam-focused MPPSC Prelims (Unit 8 Current Affairs) bullet points (highlight MP-specific news first):\n\n${headlinesText}`;

        const aiRes = await chat({
          model: MODELS.fast,
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          maxTokens: 600,
        });
        const aiJson = await aiRes.json();
        summary = aiJson.choices?.[0]?.message?.content ?? '';
      } catch {
        // Fallback below
      }
    }

    if (!summary) {
      summary = combined.map((n) => `- ${n.title}`).join('\n');
    }

    return NextResponse.json({
      date: new Date().toISOString().split('T')[0],
      summary,
      sources: combined.slice(0, 5),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load current affairs';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
