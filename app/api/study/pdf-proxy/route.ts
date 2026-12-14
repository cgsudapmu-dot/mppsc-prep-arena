import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const targetUrl = searchParams.get('url');
    if (!targetUrl || !targetUrl.startsWith('https://')) {
      return NextResponse.json({ error: 'Valid https URL required' }, { status: 400 });
    }

    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'MPPSCPrepArena/1.0 (https://mppsc-prep-arena.vercel.app)',
      },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Failed to fetch PDF (${upstream.status})` },
        { status: 502 }
      );
    }

    return new Response(upstream.body, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'PDF proxy failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
