import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import {
  firstString,
  isValidQuizType,
  normalizeStringArray,
  type SkinProfileRow,
} from '@/lib/quiz/helpers';
import { runRecommendationEngine } from '@/lib/recommendation/engine';

// POST /api/quiz/submit
// Simpan sesi & jawaban quiz (D3), perbarui skin_profiles (bila login),
// jalankan Recommendation Engine (4.0 & 5.0), simpan hasil ke recommendations
// (& shade_histories D4 bila makeup & login).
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

  const quizType = body.quizType;
  if (!isValidQuizType(quizType)) {
    return NextResponse.json(
      {
        success: false,
        message: "Field 'quizType' wajib salah satu dari: skin-type, shades, shades-and-skin-type.",
      },
      { status: 400 }
    );
  }

  const rawAnswers =
    body.answers && typeof body.answers === 'object'
      ? (body.answers as Record<string, unknown>)
      : {};

  const concerns = normalizeStringArray(rawAnswers.concerns);
  const sensitivity = firstString(rawAnswers.reaction ?? rawAnswers.sensitivity);
  const environment = firstString(rawAnswers.environment);
  const feeling = firstString(rawAnswers.feeling);
  const ingredientPreferences = normalizeStringArray(rawAnswers.ingredientPreferences);
  const toneRaw = firstString(rawAnswers.tone);
  const undertoneRaw = firstString(rawAnswers.undertone);
  const referenceShade = firstString(rawAnswers.referenceShade ?? body.referenceShade);

  const includeSkin = quizType !== 'shades';
  const includeShade = quizType !== 'skin-type';

  // Validasi minimal sesuai jenis quiz
  if (includeSkin && (concerns.length === 0 || !sensitivity || !environment || !feeling)) {
    return NextResponse.json(
      {
        success: false,
        message: 'Jawaban quiz skin type belum lengkap (concerns, reaction, environment, feeling wajib diisi).',
      },
      { status: 400 }
    );
  }
  if (includeShade && (!toneRaw || !undertoneRaw)) {
    return NextResponse.json(
      {
        success: false,
        message: 'Jawaban quiz shade belum lengkap (tone dan undertone wajib diisi).',
      },
      { status: 400 }
    );
  }

  // Ambil session user (opsional agar Guest juga aman)
  const sessionInfo = await getCurrentUser();
  const supabase = sessionInfo?.supabase ?? (await createClient());
  const userId = sessionInfo?.user?.id ?? null;

  // 1. Jalankan Recommendation Engine (D2 + D3 scoring + Gemini/fallback)
  const recResult = await runRecommendationEngine({
    supabase,
    quizType,
    skincare: {
      concerns,
      sensitivity,
      environment,
      feeling,
      ingredientPreferences,
    },
    makeup: {
      tone: toneRaw,
      undertone: undertoneRaw,
      referenceShade: referenceShade || undefined,
    },
    limit: 6,
  });

  let sessionId: string | null = null;
  let recommendationId: string | null = null;

  // 2. Simpan quiz_sessions, quiz_answers, recommendations (D3)
  //    (Jika user belum login, insert user_id = NULL tetap didukung oleh RLS)
  const { data: createdSession, error: sessionError } = await supabase
    .from('quiz_sessions')
    .insert({ user_id: userId, quiz_type: quizType })
    .select('id')
    .single<{ id: string }>();

  if (sessionError) {
    console.warn('[BE3 quiz/submit] Gagal simpan quiz_sessions:', sessionError.message);
  } else if (createdSession) {
    sessionId = createdSession.id;

    const answerRows: Array<{ session_id: string; question_key: string; answer_values: string[] }> = [];
    for (const [key, val] of Object.entries(rawAnswers)) {
      const normalized = Array.isArray(val)
        ? normalizeStringArray(val)
        : typeof val === 'string' && val.trim()
          ? [val.trim()]
          : [];
      if (normalized.length > 0) {
        answerRows.push({
          session_id: sessionId,
          question_key: key,
          answer_values: normalized,
        });
      }
    }

    if (answerRows.length > 0) {
      const { error: ansError } = await supabase.from('quiz_answers').insert(answerRows);
      if (ansError) {
        console.warn('[BE3 quiz/submit] Gagal simpan quiz_answers:', ansError.message);
      }
    }
  }

  const { data: createdRec, error: recError } = await supabase
    .from('recommendations')
    .insert({
      session_id: sessionId,
      user_id: userId,
      quiz_type: quizType,
      skin_type: recResult.skinType,
      analysis: recResult.analysis,
      items: recResult.recommendations,
      tips: recResult.tips,
    })
    .select('id')
    .single<{ id: string }>();

  if (recError) {
    console.warn('[BE3 quiz/submit] Gagal simpan recommendations:', recError.message);
  } else if (createdRec) {
    recommendationId = createdRec.id;
  }

  // 3. Khusus Customer login: upsert skin_profiles (D3) & simpan shade_histories (D4)
  if (userId) {
    const { data: existingProfile } = await supabase
      .from('skin_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle<SkinProfileRow>();

    const profilePayload = {
      user_id: userId,
      skin_type: includeSkin ? recResult.skinType : (existingProfile?.skin_type ?? null),
      concerns: includeSkin ? concerns : (existingProfile?.concerns ?? []),
      sensitivity: includeSkin ? sensitivity : (existingProfile?.sensitivity ?? ''),
      ingredient_preferences:
        ingredientPreferences.length > 0
          ? ingredientPreferences
          : (existingProfile?.ingredient_preferences ?? []),
      environment: includeSkin ? environment : (existingProfile?.environment ?? ''),
      feeling: includeSkin ? feeling : (existingProfile?.feeling ?? ''),
      tone: includeShade ? (recResult.tone ?? toneRaw) : (existingProfile?.tone ?? null),
      undertone: includeShade
        ? (recResult.undertone ?? undertoneRaw)
        : (existingProfile?.undertone ?? null),
      has_completed_skin_type_quiz:
        includeSkin || Boolean(existingProfile?.has_completed_skin_type_quiz),
      has_completed_shade_quiz:
        includeShade || Boolean(existingProfile?.has_completed_shade_quiz),
    };

    const { error: profileError } = await supabase
      .from('skin_profiles')
      .upsert(profilePayload, { onConflict: 'user_id' });

    if (profileError) {
      console.warn('[BE3 quiz/submit] Gagal update skin_profiles:', profileError.message);
    }

    if (includeShade && recResult.makeupCandidates.length > 0) {
      const recommendedShades = recResult.makeupCandidates.map(sp => ({
        productId: sp.product.id,
        brand: sp.product.brand,
        name: sp.product.name,
        shade: sp.matchedShade,
        price: sp.matchedPrice,
        image: sp.product.image,
        score: sp.score,
      }));

      const { error: shadeError } = await supabase.from('shade_histories').insert({
        user_id: userId,
        tone: recResult.tone ?? toneRaw,
        undertone: recResult.undertone ?? undertoneRaw,
        reference_shade: referenceShade || null,
        recommended_shades: recommendedShades,
      });

      if (shadeError) {
        console.warn('[BE3 quiz/submit] Gagal simpan shade_histories:', shadeError.message);
      }
    }
  }

  return NextResponse.json({
    success: true,
    data: {
      id: recommendationId,
      sessionId,
      quizType: recResult.quizType,
      skinType: recResult.skinType,
      tone: recResult.tone,
      undertone: recResult.undertone,
      analysis: recResult.analysis,
      recommendations: recResult.recommendations,
      tips: recResult.tips,
      source: recResult.source,
      catalogSource: recResult.catalogSource,
      savedToProfile: Boolean(userId),
    },
  });
}
