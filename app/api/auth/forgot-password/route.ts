import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, jsonOk } from '@/lib/auth/format';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email ?? '').trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError('Email tidak valid.', 400);
    }

    const supabase = await createClient();
    const origin = req.nextUrl.origin;

    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/callback?next=/profile`,
    });

    // Always return a generic message so account existence cannot be enumerated.
    return jsonOk({
      message: 'Jika email terdaftar, instruksi reset password telah dikirim.',
    });
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}
