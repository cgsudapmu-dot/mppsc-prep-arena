import { NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';

function toInternalEmail(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  return `${slug || 'aspirant'}@mppsc.local`;
}

function toInternalPassword(passcode: string): string {
  return `mppsc-${passcode}`;
}

export async function GET() {
  try {
    const service = createServiceClient();
    const { data, error } = await service
      .from('profiles')
      .select('id, name, avatar_url, level')
      .order('name', { ascending: true });

    if (error) throw error;
    return NextResponse.json({ users: data ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load users';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { mode, name, passcode } = (await req.json()) as {
      mode: 'login' | 'signup';
      name: string;
      passcode: string;
    };

    const cleanName = (name ?? '').trim();
    if (cleanName.length < 2) {
      return NextResponse.json(
        { error: 'Name must be at least 2 characters' },
        { status: 400 }
      );
    }

    if (!/^\d{4}$/.test(passcode ?? '')) {
      return NextResponse.json(
        { error: 'Passcode must be exactly 4 digits' },
        { status: 400 }
      );
    }

    const email = toInternalEmail(cleanName);
    const password = toInternalPassword(passcode);

    if (mode === 'signup') {
      const service = createServiceClient();
      const { error: createErr } = await service.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name: cleanName },
      });

      if (createErr) {
        return NextResponse.json({ error: createErr.message }, { status: 400 });
      }
    }

    const supabase = await createClient();
    const { data, error: signInErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInErr) {
      return NextResponse.json(
        { error: 'Invalid name or 4-digit passcode' },
        { status: 401 }
      );
    }

    return NextResponse.json({ user: data.user });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Authentication failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
