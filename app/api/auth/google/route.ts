import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, jsonOk } from '@/lib/auth/format';

export async function GET(req: NextRequest) {
  const { searchParams, origin } = req.nextUrl;
  const rawNext = searchParams.get('next') ?? '/profile';
  const next =
    rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/profile';

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error || !data.url) {
    return jsonError(error?.message || 'Gagal memulai login Google.', 500);
  }

  if (searchParams.get('format') === 'json') {
    return jsonOk({ url: data.url });
  }

  return NextResponse.redirect(data.url);
}
