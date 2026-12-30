// ============================================================================
// BE 3 — Rule-Based Skincare Scoring Engine (Proses DFD 4.0)
// Murni TypeScript: memilih & mengurutkan produk asli dari D2 berdasarkan
// profil kulit / jawaban quiz di D3. Tidak mengarang produk.
// ============================================================================

import type { CatalogProduct, ScoredProduct, SkincareProfileInput } from './types';

const CONCERN_TAG_MAP: Array<{ keywords: string[]; tag: string }> = [
  { keywords: ['acne marks', 'dark spots', 'hyperpigmentation', 'bekas jerawat'], tag: 'Dark spots' },
  { keywords: ['acne', 'blemish', 'breakout', 'jerawat'], tag: 'Acne' },
  { keywords: ['dull', 'kusam', 'bright'], tag: 'Dullness' },
  { keywords: ['pore', 'pori'], tag: 'Pores' },
  { keywords: ['fine line', 'wrinkle', 'aging'], tag: 'Fine lines' },
  { keywords: ['redness', 'kemerahan', 'calming', 'irritat'], tag: 'Redness' },
  { keywords: ['dry', 'dehydrat', 'kering'], tag: 'Dryness' },
];

export function normalizeConcerns(concerns: string[] = []): string[] {
  const tags = new Set<string>();
  for (const raw of concerns) {
    const lower = raw.toLowerCase();
    let matched = false;
    for (const rule of CONCERN_TAG_MAP) {
      if (rule.keywords.some(k => lower.includes(k))) {
        tags.add(rule.tag);
        matched = true;
      }
    }
    if (!matched && raw.trim()) {
      tags.add(raw.trim());
    }
  }
  return Array.from(tags);
}

export function isSensitiveSkin(sensitivity?: string): boolean {
  if (!sensitivity) return false;
  const lower = sensitivity.toLowerCase();
  return (
    lower.includes('easily reactive') ||
    lower.includes('sensitive') ||
    lower.includes('extreme conditions') ||
    lower.includes('not sure')
  );
}

export function inferSkinType(feeling?: string, sensitivity?: string, explicitType?: string): string {
  if (explicitType && explicitType.trim()) {
    return explicitType.trim();
  }

  const lower = (feeling || '').toLowerCase();
  let baseType = 'Normal to Combination';

  if (lower.includes('very oily') || lower.includes('t-zone')) {
    baseType = 'Oily';
  } else if (lower.includes('tight') || lower.includes('uncomfortable')) {
    baseType = 'Dry';
  } else if (lower.includes('oily in some areas')) {
    baseType = 'Combination';
  } else if (lower.includes('comfortable')) {
    baseType = 'Normal';
  }

  if (isSensitiveSkin(sensitivity) && (sensitivity || '').toLowerCase().includes('easily reactive')) {
    return `${baseType} & Sensitive`;
  }
  return baseType;
}

function getBaseSkinTypeToken(skinTypeLabel: string): string {
  const lower = skinTypeLabel.toLowerCase();
  if (lower.includes('oily')) return 'Oily';
  if (lower.includes('dry')) return 'Dry';
  if (lower.includes('combination')) return 'Combination';
  if (lower.includes('sensitive')) return 'Sensitive';
  return 'Normal';
}

export function scoreSkincareProducts(
  products: CatalogProduct[],
  input: SkincareProfileInput,
  limit = 6
): { skinType: string; scored: ScoredProduct[] } {
  const skinType = inferSkinType(input.feeling, input.sensitivity, input.skinType);
  const baseSkinToken = getBaseSkinTypeToken(skinType);
  const targetConcerns = normalizeConcerns(input.concerns);
  const sensitive = isSensitiveSkin(input.sensitivity);
  const envLower = (input.environment || '').toLowerCase();
  const prefs = (input.ingredientPreferences || []).map(p => p.toLowerCase());
  const wantsFragranceFree = prefs.some(p => p.includes('fragrance-free') || p.includes('fragrance free'));

  const eligible = products.filter(
    p => p.category === 'skincare' && p.status === 'active' && p.stock > 0
  );

  const scored: ScoredProduct[] = eligible.map(product => {
    const attrs = product.attributes;
    const ingredientsText = `${product.ingredients || ''} ${product.description || ''}`.toLowerCase();
    const reasons: string[] = [];
    let score = 0;

    // 1. Kecocokan tipe kulit (+30)
    if (attrs?.skin_types?.some(t => t.toLowerCase() === baseSkinToken.toLowerCase())) {
      score += 30;
      reasons.push(`Cocok untuk tipe kulit ${baseSkinToken}`);
    } else if (attrs?.skin_types?.some(t => t.toLowerCase() === 'all')) {
      score += 20;
      reasons.push('Cocok untuk semua tipe kulit');
    }

    // 2. Kecocokan skin concerns (+25 per concern cocok)
    if (attrs?.concerns?.length && targetConcerns.length) {
      const matchedConcerns = targetConcerns.filter(c =>
        attrs.concerns.some(pc => pc.toLowerCase() === c.toLowerCase())
      );
      if (matchedConcerns.length > 0) {
        score += matchedConcerns.length * 25;
        reasons.push(`Menargetkan masalah: ${matchedConcerns.join(', ')}`);
      }
    }

    // 3. Keamanan untuk kulit sensitif (+15 aman / -25 berisiko)
    if (sensitive) {
      if (attrs?.sensitivity_safe !== false) {
        score += 15;
        reasons.push('Formula aman untuk kulit sensitif');
      } else {
        score -= 25;
      }
    }

    // 4. Preferensi bahan aktif & fragrance-free (+15 per match)
    if (wantsFragranceFree) {
      if (attrs?.fragrance_free) {
        score += 15;
        reasons.push('Bebas pewangi (fragrance-free)');
      } else {
        score -= 10;
      }
    }

    const keyIngredients = attrs?.key_ingredients || [];
    for (const pref of prefs) {
      if (pref.includes('fragrance')) continue;
      if (
        keyIngredients.some(ing => ing.toLowerCase().includes(pref)) ||
        ingredientsText.includes(pref)
      ) {
        score += 15;
        reasons.push(`Mengandung preferensi bahan pilihanmu`);
        break;
      }
    }

    // 5. Lingkungan harian (+10)
    if (envLower.includes('air-conditioned') || envLower.includes('ac')) {
      const hydrating = ['ceramide', 'hyaluronic', 'glycerin', 'panthenol', 'squalane'];
      if (
        hydrating.some(
          h => ingredientsText.includes(h) || keyIngredients.some(k => k.toLowerCase().includes(h))
        )
      ) {
        score += 10;
        reasons.push('Membantu menjaga hidrasi di ruangan ber-AC');
      }
    } else if (envLower.includes('outdoor') || envLower.includes('sun')) {
      const protective = ['niacinamide', 'centella', 'spf', 'antioxidant', 'vitamin c'];
      if (
        protective.some(
          h => ingredientsText.includes(h) || keyIngredients.some(k => k.toLowerCase().includes(h))
        )
      ) {
        score += 10;
        reasons.push('Mendukung perlindungan kulit untuk aktivitas luar ruangan');
      }
    }

    // 6. Rating tie-breaker (maks +10)
    const ratingBonus = Math.min(10, Math.round((Number(product.rating) || 0) * 2));
    score += ratingBonus;

    if (reasons.length === 0) {
      reasons.push(`Produk ${product.sub_category} terfavorit dengan rating ${product.rating}`);
    }

    return {
      product,
      score,
      matchedShade: null,
      matchedPrice: product.price,
      keyIngredient: keyIngredients[0] || extractPrimaryIngredient(product.ingredients),
      matchReasons: reasons,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.product.rating || 0) - (a.product.rating || 0);
  });

  return {
    skinType,
    scored: scored.slice(0, limit),
  };
}

function extractPrimaryIngredient(ingredients: string | null): string {
  if (!ingredients) return 'Balanced Care Formula';
  const first = ingredients.split(',')[0]?.trim() || '';
  return first.length > 36 ? first.slice(0, 33) + '...' : first || 'Balanced Care Formula';
}
