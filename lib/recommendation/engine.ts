// ============================================================================
// BE 3 — Recommendation Engine Orchestrator (DFD 4.0 + 5.0)
// Menggabungkan catalogLoader + scoring engine + Gemini explain wrapper.
// ============================================================================

import type { SupabaseClient } from '@supabase/supabase-js';
import { explainRecommendations } from '@/lib/gemini/explain';
import { loadCatalogProducts } from './catalogLoader';
import { scoreMakeupProducts } from './makeupScoring';
import { scoreSkincareProducts } from './skincareScoring';
import type {
  MakeupPreferenceInput,
  QuizType,
  RecommendationResult,
  ScoredProduct,
  SkincareProfileInput,
} from './types';

export interface RunRecommendationParams {
  supabase: SupabaseClient;
  quizType: QuizType;
  skincare?: SkincareProfileInput;
  makeup?: MakeupPreferenceInput;
  limit?: number;
}

export interface RunRecommendationOutput extends RecommendationResult {
  catalogSource: 'supabase' | 'mock';
  makeupCandidates: ScoredProduct[];
}

export async function runRecommendationEngine(
  params: RunRecommendationParams
): Promise<RunRecommendationOutput> {
  const { supabase, quizType, skincare = {}, makeup = {}, limit = 6 } = params;
  const { products, catalogSource } = await loadCatalogProducts(supabase);

  const includeSkincare = quizType === 'skin-type' || quizType === 'shades-and-skin-type';
  const includeMakeup = quizType === 'shades' || quizType === 'shades-and-skin-type';

  let skinType = skincare.skinType?.trim() || 'Personalized';
  let tone: string | null = null;
  let undertone: string | null = null;
  let scoredProducts: ScoredProduct[] = [];
  let makeupCandidates: ScoredProduct[] = [];

  const skincareLimit = includeMakeup ? Math.max(1, Math.floor(limit / 2)) : limit;
  const makeupLimit = includeSkincare ? Math.max(1, Math.ceil(limit / 2)) : limit;

  if (includeSkincare) {
    const res = scoreSkincareProducts(products, skincare, skincareLimit);
    skinType = res.skinType;
    scoredProducts = [...scoredProducts, ...res.scored];
  }

  if (includeMakeup) {
    const res = scoreMakeupProducts(
      products,
      {
        ...makeup,
        skinType: makeup.skinType || (includeSkincare ? skinType : undefined),
      },
      makeupLimit
    );
    tone = res.tone;
    undertone = res.undertone;
    makeupCandidates = res.scored;
    scoredProducts = [...scoredProducts, ...res.scored];

    if (!includeSkincare) {
      skinType =
        tone && undertone
          ? `${tone} Skin · ${undertone} Undertone`
          : 'Shade Match Profile';
    }
  }

  const explained = await explainRecommendations({
    quizType,
    skinType,
    tone,
    undertone,
    concerns: skincare.concerns,
    sensitivity: skincare.sensitivity,
    environment: skincare.environment,
    scoredProducts,
  });

  return {
    ...explained,
    catalogSource,
    makeupCandidates,
  };
}
