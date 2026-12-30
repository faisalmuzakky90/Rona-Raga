// ============================================================================
// BE 3 — Rule-Based Makeup & Shade Scoring Engine (Proses DFD 5.0)
// Murni TypeScript: mencocokkan skin tone, undertone, shade referensi,
// dan (opsional) tipe kulit dari D3 ke produk makeup asli di D2.
// ============================================================================

import type {
  CatalogProduct,
  MakeupPreferenceInput,
  ProductVariantRow,
  ScoredProduct,
} from './types';

const TONE_ORDER = ['Fair', 'Light', 'Medium', 'Tan', 'Deep'] as const;

export function normalizeTone(raw?: string | null): string | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (!lower) return null;
  // Cek label utama di awal string dulu agar "Medium (medium/tan)" tidak terbaca "Tan"
  if (lower.startsWith('fair') || lower.includes('very light')) return 'Fair';
  if (lower.startsWith('deep') || lower.startsWith('rich') || lower.includes('dark')) return 'Deep';
  if (lower.startsWith('medium')) return 'Medium';
  if (lower.startsWith('tan')) return 'Tan';
  if (lower.startsWith('light')) return 'Light';
  // Fallback substring jika input bebas dari user/API
  if (lower.includes('fair')) return 'Fair';
  if (lower.includes('deep') || lower.includes('rich')) return 'Deep';
  if (lower.includes('medium')) return 'Medium';
  if (lower.includes('tan') || lower.includes('brown')) return 'Tan';
  if (lower.includes('light')) return 'Light';
  return raw.trim() || null;
}

export function normalizeUndertone(raw?: string | null): string | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (!lower) return null;
  // Cek label utama di awal string dulu agar "Neutral (...between warm and cool)" tidak terbaca "Warm"
  if (lower.startsWith('neutral') || lower.includes('balanced')) return 'Neutral';
  if (lower.startsWith('olive')) return 'Olive';
  if (lower.startsWith('warm')) return 'Warm';
  if (lower.startsWith('cool')) return 'Cool';
  // Fallback substring jika input bebas dari user/API
  if (lower.includes('neutral')) return 'Neutral';
  if (lower.includes('olive')) return 'Olive';
  if (lower.includes('warm') || lower.includes('yellow') || lower.includes('golden')) return 'Warm';
  if (lower.includes('cool') || lower.includes('red') || lower.includes('blue') || lower.includes('pink')) return 'Cool';
  return raw.trim() || null;
}

function isAdjacentTone(toneA: string, toneB: string): boolean {
  const idxA = TONE_ORDER.indexOf(toneA as (typeof TONE_ORDER)[number]);
  const idxB = TONE_ORDER.indexOf(toneB as (typeof TONE_ORDER)[number]);
  return idxA !== -1 && idxB !== -1 && Math.abs(idxA - idxB) === 1;
}

function scoreVariantMatch(
  variant: ProductVariantRow,
  targetTone: string | null,
  targetUndertone: string | null,
  refLower: string
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const vTone = normalizeTone(variant.tone);
  const vUndertone = normalizeUndertone(variant.undertone);

  if (targetTone && vTone) {
    if (vTone === targetTone) {
      score += 35;
      reasons.push(`Shade cocok untuk skin tone ${targetTone}`);
    } else if (isAdjacentTone(vTone, targetTone)) {
      score += 12;
      reasons.push(`Skin tone berdekatan (${vTone}) untuk ${targetTone}`);
    }
  }

  if (targetUndertone && vUndertone) {
    if (vUndertone === targetUndertone) {
      score += 35;
      reasons.push(`Undertone sangat pas (${targetUndertone})`);
    } else if (vUndertone === 'Neutral' || targetUndertone === 'Neutral') {
      score += 15;
      reasons.push(`Undertone ${vUndertone} masih mudah menyatu dengan ${targetUndertone}`);
    }
  }

  if (refLower && variant.shade && variant.shade.toLowerCase().includes(refLower)) {
    score += 20;
    reasons.push(`Mendekati shade referensi "${variant.shade}"`);
  }

  return { score, reasons };
}

export function scoreMakeupProducts(
  products: CatalogProduct[],
  input: MakeupPreferenceInput,
  limit = 6
): { tone: string | null; undertone: string | null; scored: ScoredProduct[] } {
  const targetTone = normalizeTone(input.tone);
  const targetUndertone = normalizeUndertone(input.undertone);
  const skinTypeLower = (input.skinType || '').toLowerCase();
  const finishLower = (input.finish || '').toLowerCase();
  const coverageLower = (input.coverage || '').toLowerCase();
  const refLower = (input.referenceShade || '').trim().toLowerCase();

  const eligible = products.filter(
    p => p.category === 'makeup' && p.status === 'active' && p.stock > 0
  );

  const scored: ScoredProduct[] = eligible.map(product => {
    const attrs = product.attributes;
    const availableVariants = (product.variants || []).filter(v => v.stock > 0);
    let score = 0;
    let matchedShade: string | null = product.shade;
    let matchedPrice = product.price;
    const reasons: string[] = [];

    // 1. Cek varian shade terbaik (bila produk punya variants)
    if (availableVariants.length > 0) {
      let bestVariant = availableVariants[0];
      let bestVariantScore = -1;
      let bestVariantReasons: string[] = [];

      for (const variant of availableVariants) {
        const res = scoreVariantMatch(variant, targetTone, targetUndertone, refLower);
        if (res.score > bestVariantScore) {
          bestVariant = variant;
          bestVariantScore = res.score;
          bestVariantReasons = res.reasons;
        }
      }

      score += Math.max(0, bestVariantScore);
      matchedShade = bestVariant.shade || bestVariant.label || product.shade;
      matchedPrice = bestVariant.price || product.price;
      reasons.push(...bestVariantReasons);
    } else if (attrs) {
      // Fallback ke atribut tingkat produk (tone & undertone)
      if (targetTone && attrs.skin_tones?.length) {
        const tones = attrs.skin_tones.map(t => normalizeTone(t)).filter(Boolean) as string[];
        if (tones.includes(targetTone)) {
          score += 35;
          reasons.push(`Cocok untuk skin tone ${targetTone}`);
        } else if (tones.some(t => isAdjacentTone(t, targetTone))) {
          score += 12;
          reasons.push(`Skin tone fleksibel mendekati ${targetTone}`);
        }
      }

      if (targetUndertone && attrs.undertones?.length) {
        const uts = attrs.undertones.map(u => normalizeUndertone(u)).filter(Boolean) as string[];
        if (uts.includes(targetUndertone)) {
          score += 35;
          reasons.push(`Undertone cocok (${targetUndertone})`);
        } else if (uts.includes('Neutral') || targetUndertone === 'Neutral') {
          score += 15;
          reasons.push(`Undertone mudah beradaptasi untuk ${targetUndertone}`);
        }
      }
    }

    // 2. Kecocokan referensi shade di level produk (bila tidak ada varian)
    if (refLower && product.shade && product.shade.toLowerCase().includes(refLower)) {
      score += 15;
      if (!reasons.some(r => r.includes('referensi'))) {
        reasons.push(`Mendekati shade referensi "${product.shade}"`);
      }
    }

    // 3. Kompatibilitas tipe kulit dari D3 (opsional) (+15)
    if (skinTypeLower && attrs?.finish) {
      const f = attrs.finish.toLowerCase();
      if (skinTypeLower.includes('oily') && f.includes('matte')) {
        score += 15;
        reasons.push('Hasil matte membantu menahan minyak untuk kulit berminyak');
      } else if (skinTypeLower.includes('dry') && (f.includes('dewy') || f.includes('satin') || f.includes('glow'))) {
        score += 15;
        reasons.push('Finish lembut & lembap cocok untuk kulit kering');
      }
    }

    // 4. Preferensi finish & coverage eksplisit
    if (finishLower && attrs?.finish?.toLowerCase().includes(finishLower)) {
      score += 10;
      reasons.push(`Sesuai preferensi finish ${attrs.finish}`);
    }
    if (coverageLower && attrs?.coverage?.toLowerCase().includes(coverageLower)) {
      score += 10;
      reasons.push(`Coverage sesuai preferensi (${attrs.coverage})`);
    }

    // 5. Rating tie-breaker (maks +10)
    score += Math.min(10, Math.round((Number(product.rating) || 0) * 2));

    if (reasons.length === 0) {
      reasons.push(`Kandidat ${product.sub_category} populer dengan rating ${product.rating}`);
    }

    const keyLabel = matchedShade
      ? `Shade: ${matchedShade}`
      : attrs?.finish
        ? `${attrs.finish} finish`
        : product.sub_category;

    return {
      product,
      score,
      matchedShade,
      matchedPrice,
      keyIngredient: keyLabel,
      matchReasons: reasons,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.product.rating || 0) - (a.product.rating || 0);
  });

  return {
    tone: targetTone,
    undertone: targetUndertone,
    scored: scored.slice(0, limit),
  };
}
