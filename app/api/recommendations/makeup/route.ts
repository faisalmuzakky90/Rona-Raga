import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { firstString, type SkinProfileRow } from '@/lib/quiz/helpers';
import { runRecommendationEngine } from '@/lib/recommendation/engine';

// POST /api/recommendations/makeup (Proses DFD 5.0)
// Publik (Guest maupun Customer): baca D2 (+ D3 jika login), cocokkan tone/undertone/
// referenceShade. Jika Customer login dan saveToHistory !== false, otomatis simpan ke D4.
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Body JSON tidak valid.' },
      { status: 400 }
    );
  }

  const sessionInfo = await getCurrentUser();
  const supabase = sessionInfo?.supabase ?? (await createClient());
  const userId = sessionInfo?.user?.id ?? null;

  // Bila Customer login, ambil fallback skinType / tone / undertone dari D3
  let existingProfile: SkinProfileRow | null = null;
  if (userId) {
    const { data } = await supabase
      .from('skin_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle<SkinProfileRow>();
    existingProfile = data ?? null;
  }

  const tone = firstString(body.tone) || (existingProfile?.tone ?? '');
  const undertone = firstString(body.undertone) || (existingProfile?.undertone ?? '');
  const skinType = firstString(body.skinType) || (existingProfile?.skin_type ?? '');
  const finish = firstString(body.finish);
  const coverage = firstString(body.coverage);
  const referenceShade = firstString(body.referenceShade);

  if (!tone || !undertone) {
    return NextResponse.json(
      {
        success: false,
        message: "Field 'tone' dan 'undertone' wajib diisi (atau lengkapi dulu beauty quiz shade).",
      },
      { status: 400 }
    );
  }

  const limitRaw = Number(body.limit);
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(12, Math.floor(limitRaw)) : 6;
  const shouldSaveHistory = Boolean(userId) && body.saveToHistory !== false;

  const result = await runRecommendationEngine({
    supabase,
    quizType: 'shades',
    makeup: {
      tone,
      undertone,
      skinType: skinType || undefined,
      finish: finish || undefined,
      coverage: coverage || undefined,
      referenceShade: referenceShade || undefined,
    },
    limit,
  });

  let shadeHistoryId: string | null = null;
  if (shouldSaveHistory && userId) {
    const recommendedShades = result.makeupCandidates.map(sp => ({
      productId: sp.product.id,
      brand: sp.product.brand,
      name: sp.product.name,
      shade: sp.matchedShade,
      price: sp.matchedPrice,
      image: sp.product.image,
      score: sp.score,
    }));

    const { data: saved, error: saveError } = await supabase
      .from('shade_histories')
      .insert({
        user_id: userId,
        tone: result.tone ?? tone,
        undertone: result.undertone ?? undertone,
        reference_shade: referenceShade || null,
        recommended_shades: recommendedShades,
      })
      .select('id')
      .single<{ id: string }>();

    if (saveError) {
      console.warn('[BE3 recommendations/makeup] Gagal simpan shade_histories:', saveError.message);
    } else if (saved) {
      shadeHistoryId = saved.id;
    }
  }

  return NextResponse.json({
    success: true,
    data: {
      shadeHistoryId,
      quizType: result.quizType,
      skinType: result.skinType,
      tone: result.tone,
      undertone: result.undertone,
      analysis: result.analysis,
      recommendations: result.recommendations,
      tips: result.tips,
      source: result.source,
      catalogSource: result.catalogSource,
      savedToHistory: Boolean(shadeHistoryId),
    },
  });
}
