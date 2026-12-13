import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { chat, MODELS } from '@/lib/openrouter';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { imageUrl } = (await req.json()) as { imageUrl: string };
    if (!imageUrl) {
      return NextResponse.json({ error: 'imageUrl is required' }, { status: 400 });
    }

    const res = await chat({
      model: MODELS.vision,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Extract all legible study text (English and/or Hindi) from this image accurately. Preserve headings and bullet points. Return only the extracted text.',
            },
            {
              type: 'image_url',
              image_url: { url: imageUrl },
            },
          ],
        },
      ],
      stream: false,
    });

    const data = await res.json();
    const text: string = data.choices?.[0]?.message?.content ?? '';

    return NextResponse.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OCR failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
