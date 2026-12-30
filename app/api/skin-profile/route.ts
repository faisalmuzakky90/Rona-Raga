import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import {
  mapSkinProfileToResponse,
  normalizeStringArray,
  type SkinProfileRow,
} from '@/lib/quiz/helpers';

// GET /api/skin-profile — Ambil profil kulit milik user yang sedang login (DFD 3.0)
export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('skin_profiles')
    .select('*')
    .eq('user_id', auth.user.id)
    .maybeSingle<SkinProfileRow>();

  if (error) {
    return NextResponse.json(
      { success: false, message: `Gagal mengambil skin profile: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    data: data ? mapSkinProfileToResponse(data) : null,
  });
}

// PATCH /api/skin-profile — Buat atau perbarui profil kulit milik user (DFD 3.0)
export async function PATCH(req: NextRequest) {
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

  // Ambil profil lama (bila ada) agar field yang tidak dikirim tidak tertimpa kosong
  const { data: existing } = await auth.supabase
    .from('skin_profiles')
    .select('*')
    .eq('user_id', auth.user.id)
    .maybeSingle<SkinProfileRow>();

  const payload = {
    user_id: auth.user.id,
    skin_type:
      body.skinType !== undefined
        ? String(body.skinType || '').trim() || null
        : (existing?.skin_type ?? null),
    concerns:
      body.concerns !== undefined
        ? normalizeStringArray(body.concerns)
        : (existing?.concerns ?? []),
    sensitivity:
      body.sensitivity !== undefined
        ? String(body.sensitivity || '').trim()
        : (existing?.sensitivity ?? ''),
    ingredient_preferences:
      body.ingredientPreferences !== undefined
        ? normalizeStringArray(body.ingredientPreferences)
        : (existing?.ingredient_preferences ?? []),
    environment:
      body.environment !== undefined
        ? String(body.environment || '').trim()
        : (existing?.environment ?? ''),
    feeling:
      body.feeling !== undefined
        ? String(body.feeling || '').trim()
        : (existing?.feeling ?? ''),
    tone:
      body.tone !== undefined
        ? String(body.tone || '').trim() || null
        : (existing?.tone ?? null),
    undertone:
      body.undertone !== undefined
        ? String(body.undertone || '').trim() || null
        : (existing?.undertone ?? null),
    has_completed_skin_type_quiz:
      body.hasCompletedSkinTypeQuiz !== undefined
        ? Boolean(body.hasCompletedSkinTypeQuiz)
        : (existing?.has_completed_skin_type_quiz ?? false),
    has_completed_shade_quiz:
      body.hasCompletedShadeQuiz !== undefined
        ? Boolean(body.hasCompletedShadeQuiz)
        : (existing?.has_completed_shade_quiz ?? false),
  };

  const { data, error } = await auth.supabase
    .from('skin_profiles')
    .upsert(payload, { onConflict: 'user_id' })
    .select('*')
    .single<SkinProfileRow>();

  if (error) {
    return NextResponse.json(
      { success: false, message: `Gagal menyimpan skin profile: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    data: mapSkinProfileToResponse(data),
  });
}
