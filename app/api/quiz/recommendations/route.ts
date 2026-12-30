import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import {
  firstString,
  isValidQuizType,
  normalizeStringArray,
} from '@/lib/quiz/helpers';
import { runRecommendationEngine } from '@/lib/recommendation/engine';

// POST /api/quiz/recommendations
// Upgrade dari starter FE: TIDAK lagi mengarang produk dengan AI.
// Produk wajib diambil & di-score dari D2 (Supabase), lalu Gemini hanya menyusun penjelasan & tips.
// Response mengembalikan field top-level (agar FE app/quiz/page.tsx tetap 100% kompatibel)
// sekaligus dibungkus success + data (sesuai kontrak API bersama).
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

  const quizType = isValidQuizType(body.quizType) ? body.quizType : 'skin-type';
  const rawAnswers =
    body.answers && typeof body.answers === 'object'
      ? (body.answers as Record<string, unknown>)
      : {};

  const sessionInfo = await getCurrentUser();
  const supabase = sessionInfo?.supabase ?? (await createClient());

  const result = await runRecommendationEngine({
    supabase,
    quizType,
    skincare: {
      concerns: normalizeStringArray(rawAnswers.concerns),
      sensitivity: firstString(rawAnswers.reaction ?? rawAnswers.sensitivity),
      environment: firstString(rawAnswers.environment),
      feeling: firstString(rawAnswers.feeling),
      ingredientPreferences: normalizeStringArray(rawAnswers.ingredientPreferences),
    },
    makeup: {
      tone: firstString(rawAnswers.tone),
      undertone: firstString(rawAnswers.undertone),
      referenceShade: firstString(rawAnswers.referenceShade ?? body.referenceShade) || undefined,
    },
    limit: 6,
  });

  const payload = {
    quizType: result.quizType,
    skinType: result.skinType,
    tone: result.tone,
    undertone: result.undertone,
    analysis: result.analysis,
    recommendations: result.recommendations,
    tips: result.tips,
    source: result.source,
    catalogSource: result.catalogSource,
  };

  return NextResponse.json({
    success: true,
    ...payload,
    data: payload,
  });
}
