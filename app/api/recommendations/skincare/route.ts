import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import {
  firstString,
  normalizeStringArray,
  type SkinProfileRow,
} from '@/lib/quiz/helpers';
import { runRecommendationEngine } from '@/lib/recommendation/engine';

// POST /api/recommendations/skincare (Proses DFD 4.0)
// Customer login: baca D2 (produk) + D3 (skin_profiles), jalankan rule-based scoring
// + Gemini penjelasan (fallback otomatis jika key/kuota bermasalah).
export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown> = {};
  try {
    const raw = await req.text();
    if (raw.trim()) body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { success: false, message: 'Body JSON tidak valid.' },
      { status: 400 }
    );
  }

  // Ambil default dari skin_profiles milik user (D3)
  const { data: profile } = await auth.supabase
    .from('skin_profiles')
    .select('*')
    .eq('user_id', auth.user.id)
    .maybeSingle<SkinProfileRow>();

  const concerns =
    body.concerns !== undefined
      ? normalizeStringArray(body.concerns)
      : (profile?.concerns ?? []);
  const sensitivity =
    body.sensitivity !== undefined
      ? firstString(body.sensitivity)
      : (profile?.sensitivity ?? '');
  const environment =
    body.environment !== undefined
      ? firstString(body.environment)
      : (profile?.environment ?? '');
  const feeling =
    body.feeling !== undefined
      ? firstString(body.feeling)
      : (profile?.feeling ?? '');
  const skinType =
    body.skinType !== undefined
      ? firstString(body.skinType)
      : (profile?.skin_type ?? '');
  const ingredientPreferences =
    body.ingredientPreferences !== undefined
      ? normalizeStringArray(body.ingredientPreferences)
      : (profile?.ingredient_preferences ?? []);

  const limitRaw = Number(body.limit);
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(12, Math.floor(limitRaw)) : 6;
  const shouldSave = body.save !== false;

  const result = await runRecommendationEngine({
    supabase: auth.supabase,
    quizType: 'skin-type',
    skincare: {
      concerns,
      sensitivity,
      environment,
      feeling,
      skinType: skinType || undefined,
      ingredientPreferences,
    },
    limit,
  });

  let recommendationId: string | null = null;
  if (shouldSave) {
    const { data: saved, error: saveError } = await auth.supabase
      .from('recommendations')
      .insert({
        session_id: null,
        user_id: auth.user.id,
        quiz_type: 'skin-type',
        skin_type: result.skinType,
        analysis: result.analysis,
        items: result.recommendations,
        tips: result.tips,
      })
      .select('id')
      .single<{ id: string }>();

    if (saveError) {
      console.warn('[BE3 recommendations/skincare] Gagal simpan riwayat:', saveError.message);
    } else if (saved) {
      recommendationId = saved.id;
    }
  }

  return NextResponse.json({
    success: true,
    data: {
      id: recommendationId,
      quizType: result.quizType,
      skinType: result.skinType,
      analysis: result.analysis,
      recommendations: result.recommendations,
      tips: result.tips,
      source: result.source,
      catalogSource: result.catalogSource,
    },
  });
}
