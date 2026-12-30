import { NextResponse } from 'next/server';
import { getSupabaseEnv, hasSupabaseEnv } from '@/lib/supabase/env';

export async function GET() {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      {
        success: false,
        message: 'Supabase env vars belum diisi di .env.local',
      },
      { status: 500 }
    );
  }

  try {
    const { url, key } = getSupabaseEnv();
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: 'no-store',
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          success: false,
          message: `Supabase merespons status ${res.status}. Cek URL dan key di .env.local`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        status: 'connected',
        supabaseUrl: url,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : 'Gagal terhubung ke Supabase',
      },
      { status: 500 }
    );
  }
}
