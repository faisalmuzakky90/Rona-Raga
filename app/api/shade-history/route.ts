import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { firstString } from '@/lib/quiz/helpers';

// GET /api/shade-history — Ambil riwayat shade makeup milik Customer (DFD D4)
export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('shade_histories')
    .select('id, tone, undertone, reference_shade, recommended_shades, created_at')
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { success: false, message: `Gagal mengambil riwayat shade: ${error.message}` },
      { status: 500 }
    );
  }

  const histories = (data || []).map(row => ({
    id: row.id,
    tone: row.tone,
    undertone: row.undertone,
    referenceShade: row.reference_shade,
    recommendedShades: row.recommended_shades,
    createdAt: row.created_at,
  }));

  return NextResponse.json({
    success: true,
    data: histories,
  });
}

// POST /api/shade-history — Simpan manual shade pilihan/hasil pencarian Customer (DFD D4)
export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Body JSON tidak valid.' },
      { status: 400 }
    );
  }

  const tone = firstString(body.tone);
  const undertone = firstString(body.undertone);
  const referenceShade = firstString(body.referenceShade);
  const recommendedShades = Array.isArray(body.recommendedShades) ? body.recommendedShades : [];

  if (!tone || !undertone) {
    return NextResponse.json(
      { success: false, message: "Field 'tone' dan 'undertone' wajib diisi." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from('shade_histories')
    .insert({
      user_id: auth.user.id,
      tone,
      undertone,
      reference_shade: referenceShade || null,
      recommended_shades: recommendedShades,
    })
    .select('id, tone, undertone, reference_shade, recommended_shades, created_at')
    .single();

  if (error) {
    return NextResponse.json(
      { success: false, message: `Gagal menyimpan riwayat shade: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        id: data.id,
        tone: data.tone,
        undertone: data.undertone,
        referenceShade: data.reference_shade,
        recommendedShades: data.recommended_shades,
        createdAt: data.created_at,
      },
    },
    { status: 201 }
  );
}
