import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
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
      const title =
        block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/)?.[1] ||
        block.match(/<title>(.*?)<\/title>/)?.[1] ||
        '';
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
    const mode = searchParams.get('mode') === 'monthly' ? 'monthly' : 'daily';
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const defaultYesterday = d.toISOString().split('T')[0];
    const dateParam = searchParams.get('date') || defaultYesterday;
    const monthKey = (searchParams.get('month') || dateParam.slice(0, 7));

    const service =
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
        ? createServiceClient()
        : null;

    if (mode === 'monthly') {
      if (service) {
        const { data: rows } = await service
          .from('daily_current_affairs')
          .select('date, summary_en, summary_hi, sources_json')
          .eq('month_key', monthKey)
          .order('date', { ascending: false })
          .limit(31);

        if (rows && rows.length > 0) {
          return NextResponse.json({
            month: monthKey,
            items: rows.map((r) => ({
              date: r.date,
              summary: lang === 'hi' && r.summary_hi ? r.summary_hi : r.summary_en,
              sources: r.sources_json ?? [],
            })),
          });
        }
      }
      return NextResponse.json({ month: monthKey, items: [] });
    }

    // 1. Check Supabase cache first so we NEVER waste AI tokens on repeated opens
    if (service) {
      try {
        const { data: existing } = await service
          .from('daily_current_affairs')
          .select('*')
          .eq('date', dateParam)
          .maybeSingle();

        if (existing) {
          return NextResponse.json({
            date: existing.date,
            summary:
              lang === 'hi' && existing.summary_hi
                ? existing.summary_hi
                : existing.summary_en,
            sources: existing.sources_json ?? [],
            cached: true,
          });
        }
      } catch {
        // Table may not exist yet if 0006 wasn't run; continue gracefully
      }
    }

    // 2. Fetch live MP & India headlines once for today
    const [mpNews, indiaNews] = await Promise.all([
      fetchRssHeadlines('Madhya Pradesh government scheme cabinet'),
      fetchRssHeadlines('India PIB policy economy science'),
    ]);

    const combined = [...mpNews.slice(0, 4), ...indiaNews.slice(0, 4)];
    const headlinesText = combined.map((n, i) => `${i + 1}. ${n.title}`).join('\n');

    let summaryEn = '';
    let summaryHi = '';

    if (process.env.OPENROUTER_API_KEY && combined.length > 0) {
      try {
        const prompt = `Summarize these latest headlines into 5 crisp MPPSC Prelims (Unit 8 Current Affairs) bullet points (MP-specific first).
Return ONLY valid JSON (no markdown fences): {"en":"markdown bullets","hi":"Hindi Devanagari markdown bullets"}

Headlines:
${headlinesText}`;

        const aiRes = await chat({
          model: MODELS.fast,
          messages: [{ role: 'user', content: prompt }],
          stream: false,
          maxTokens: 700,
        });
        const aiJson = await aiRes.json();
        const raw = (aiJson.choices?.[0]?.message?.content ?? '')
          .replace(/```json\s*|\s*```/g, '')
          .trim();
        const parsed = JSON.parse(raw) as { en?: string | string[]; hi?: string | string[] };
        summaryEn = Array.isArray(parsed.en) ? parsed.en.join('\n') : String(parsed.en ?? '');
        summaryHi = Array.isArray(parsed.hi) ? parsed.hi.join('\n') : String(parsed.hi ?? '');
      } catch {
        // Fallback below
      }
    }

    if (!summaryEn) {
      summaryEn = combined.map((n) => `- ${n.title}`).join('\n');
    }

    // 3. Persist to Supabase so subsequent visits cost 0 AI tokens
    if (service && summaryEn) {
      try {
        await service.from('daily_current_affairs').upsert(
          {
            date: dateParam,
            month_key: dateParam.slice(0, 7),
            summary_en: summaryEn,
            summary_hi: summaryHi || null,
            sources_json: combined.slice(0, 5),
          },
          { onConflict: 'date' }
        );
      } catch {
        // Ignore if table not yet migrated
      }
    }

    return NextResponse.json({
      date: dateParam,
      summary: lang === 'hi' && summaryHi ? summaryHi : summaryEn,
      sources: combined.slice(0, 5),
      cached: false,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load current affairs';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
