// ============================================================================
// BE 3 — Helper Validasi & Mapper Quiz / Skin Profile (DFD 3.0)
// ============================================================================

import type { QuizType } from '@/lib/recommendation/types';

export const VALID_QUIZ_TYPES: readonly QuizType[] = [
  'skin-type',
  'shades',
  'shades-and-skin-type',
];

export function isValidQuizType(value: unknown): value is QuizType {
  return typeof value === 'string' && VALID_QUIZ_TYPES.includes(value as QuizType);
}

export function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map(item => item.trim())
    .filter(Boolean);
}

export function firstString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const found = value.find((item): item is string => typeof item === 'string' && item.trim().length > 0);
    return found ? found.trim() : '';
  }
  return '';
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export interface SkinProfileRow {
  id: string;
  user_id: string;
  skin_type: string | null;
  concerns: string[];
  sensitivity: string;
  ingredient_preferences: string[];
  environment: string;
  feeling: string;
  tone: string | null;
  undertone: string | null;
  has_completed_skin_type_quiz: boolean;
  has_completed_shade_quiz: boolean;
  updated_at: string;
}

export function mapSkinProfileToResponse(row: SkinProfileRow) {
  return {
    id: row.id,
    userId: row.user_id,
    skinType: row.skin_type ?? '',
    concerns: row.concerns ?? [],
    sensitivity: row.sensitivity ?? '',
    ingredientPreferences: row.ingredient_preferences ?? [],
    environment: row.environment ?? '',
    feeling: row.feeling ?? '',
    tone: row.tone ?? null,
    undertone: row.undertone ?? null,
    hasCompletedSkinTypeQuiz: Boolean(row.has_completed_skin_type_quiz),
    hasCompletedShadeQuiz: Boolean(row.has_completed_shade_quiz),
    updatedAt: row.updated_at,
  };
}
