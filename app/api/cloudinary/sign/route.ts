import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

export async function POST(req: Request) {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: 'Cloudinary environment variables not configured' },
        { status: 500 }
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    const body = (await req.json()) as { folder?: string; tags?: string };
    const timestamp = Math.round(Date.now() / 1000);
    const folder = body.folder || 'mppsc-notes';

    const paramsToSign: Record<string, string | number> = {
      timestamp,
      folder,
    };
    if (body.tags) {
      paramsToSign.tags = body.tags;
    }

    const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

    return NextResponse.json({
      signature,
      timestamp,
      folder,
      tags: body.tags || '',
      cloud_name: cloudName,
      api_key: apiKey,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Signing failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
