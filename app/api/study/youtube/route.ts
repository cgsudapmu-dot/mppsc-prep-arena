import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q')?.trim();
  if (!query) {
    return NextResponse.json({ error: 'Missing query parameter' }, { status: 400 });
  }

  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    const res = await fetch(searchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9,hi;q=0.8',
      },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json({ videos: [] }, { status: 200 });
    }

    const html = await res.text();
    const seen = new Set<string>(['M7lc1UVf-VE']);
    const videos: Array<{ videoId: string; title: string }> = [];

    for (const chunk of html.split('"videoRenderer":').slice(1)) {
      const head = chunk.slice(0, 2500);
      const vidMatch = head.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
      if (!vidMatch) continue;
      const videoId = vidMatch[1];
      if (seen.has(videoId)) continue;

      const titleMatch =
        head.match(/"title":\{"runs":\[\{"text":"([^"]+)"/) ||
        head.match(/"title":\{"simpleText":"([^"]+)"/);
      const title = titleMatch
        ? titleMatch[1].replace(/\\u0026/g, '&').replace(/\\"/g, '"')
        : `${query} — Lecture ${videos.length + 1}`;
      seen.add(videoId);
      videos.push({ videoId, title });
      if (videos.length >= 5) break;
    }

    // Fallback: extract raw videoIds if renderer regex missed any
    if (videos.length === 0) {
      const idMatches = html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g);
      for (const m of idMatches) {
        if (!seen.has(m[1])) {
          seen.add(m[1]);
          videos.push({ videoId: m[1], title: `${query} — Lecture ${videos.length + 1}` });
          if (videos.length >= 5) break;
        }
      }
    }

    return NextResponse.json(
      { videos },
      {
        headers: {
          'Cache-Control': 'public, max-age=86400',
        },
      }
    );
  } catch {
    return NextResponse.json({ videos: [] }, { status: 200 });
  }
}
