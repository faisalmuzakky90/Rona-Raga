// ============================================================================
// BE 3 — Shared Types untuk Recommendation Engine (D2, D3, D4)
// Selaras dengan kontrak tabel BE 2 (products, product_variants, product_attributes)
// dan format output FE (app/quiz/results/page.tsx).
// ============================================================================

export type QuizType = 'skin-type' | 'shades' | 'shades-and-skin-type';

export interface ProductVariantRow {
  id: string;
  product_id: string;
  label: string | null;
  shade: string | null;
  tone: string | null;
  undertone: string | null;
  price: number;
  original_price: number | null;
  stock: number;
}

export interface ProductAttributesRow {
  skin_types: string[];
  concerns: string[];
  sensitivity_safe: boolean;
  key_ingredients: string[];
  fragrance_free: boolean;
  skin_tones: string[];
  undertones: string[];
  finish: string | null;
  coverage: string | null;
}

export interface CatalogProduct {
  id: string;
  brand: string;
  name: string;
  short_name: string;
  category: 'skincare' | 'makeup';
  sub_category: string;
  price: number;
  original_price: number | null;
  discount: string | null;
  volume: string;
  rating: number;
  review_count: number;
  recommend_count: number;
  image: string;
  shade: string | null;
  description: string | null;
  benefits: string[];
  ingredients: string | null;
  stock: number;
  status: 'active' | 'draft' | 'archived';
  attributes: ProductAttributesRow | null;
  variants: ProductVariantRow[];
}

export interface SkincareProfileInput {
  concerns?: string[];
  sensitivity?: string;
  environment?: string;
  feeling?: string;
  skinType?: string;
  ingredientPreferences?: string[];
}

export interface MakeupPreferenceInput {
  tone?: string;
  undertone?: string;
  skinType?: string;
  finish?: string;
  coverage?: string;
  referenceShade?: string;
}

export interface ScoredProduct {
  product: CatalogProduct;
  score: number;
  matchedShade: string | null;
  matchedPrice: number;
  keyIngredient: string;
  matchReasons: string[];
}

/**
 * Format item rekomendasi yang 100% kompatibel dengan FE (app/quiz/results/page.tsx)
 * sekaligus membawa field ekstra dari DB (productId, image, score, shade) untuk integrasi lanjutan.
 */
export interface RecommendationItem {
  productId: string;
  name: string;
  brand: string;
  category: 'skincare' | 'makeup';
  reason: string;
  priceRange: string;
  price: number;
  keyIngredient: string;
  image: string;
  shade: string | null;
  score: number;
}

export interface RecommendationResult {
  quizType: QuizType;
  skinType: string;
  tone: string | null;
  undertone: string | null;
  analysis: string;
  recommendations: RecommendationItem[];
  tips: string[];
  source: 'gemini' | 'fallback';
}

export function formatIdr(amount: number): string {
  return `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`;
}

export function buildPriceRange(product: CatalogProduct, matchedPrice: number): string {
  if (product.original_price && product.original_price > matchedPrice) {
    return `${formatIdr(matchedPrice)} - ${formatIdr(product.original_price)}`;
  }
  return formatIdr(matchedPrice);
}
