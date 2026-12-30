// ============================================================================
// BE 3 — Google Gemini API Wrapper dengan Grounding & Fallback Otomatis
// ATURAN PENTING:
// - Gemini TIDAK boleh mengarang produk baru.
// - Gemini hanya menyusun analisis kulit, alasan kecocokan untuk produk yang
//   sudah dipilih oleh rule-based scoring engine, dan tips perawatan.
// - Jika GEMINI_API_KEY kosong / timeout / kuota habis / JSON rusak,
//   otomatis memakai penjelasan template (fallback) agar endpoint tetap 200 OK.
// ============================================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  buildPriceRange,
  type QuizType,
  type RecommendationItem,
  type RecommendationResult,
  type ScoredProduct,
} from '@/lib/recommendation/types';

export interface ExplainRequest {
  quizType: QuizType;
  skinType: string;
  tone: string | null;
  undertone: string | null;
  concerns?: string[];
  sensitivity?: string;
  environment?: string;
  scoredProducts: ScoredProduct[];
}

interface GeminiExplainPayload {
  analysis?: string;
  reasonsByProductId?: Record<string, string>;
  tips?: string[];
}

const GEMINI_TIMEOUT_MS = 10_000;

function buildFallbackItems(scoredProducts: ScoredProduct[]): RecommendationItem[] {
  return scoredProducts.map(sp => ({
    productId: sp.product.id,
    name: sp.product.name,
    brand: sp.product.brand,
    category: sp.product.category,
    reason: sp.matchReasons.join('. ') + '.',
    priceRange: buildPriceRange(sp.product, sp.matchedPrice),
    price: sp.matchedPrice,
    keyIngredient: sp.keyIngredient,
    image: sp.product.image,
    shade: sp.matchedShade,
    score: sp.score,
  }));
}

function buildFallbackAnalysis(req: ExplainRequest): string {
  const parts: string[] = [];

  if (req.quizType !== 'shades') {
    const concernText =
      req.concerns && req.concerns.length > 0
        ? `dengan fokus pada ${req.concerns.join(', ')}`
        : 'untuk menjaga keseimbangan dan kelembapan kulit sehari-hari';
    parts.push(`Berdasarkan jawabanmu, profil kulitmu mengarah ke ${req.skinType} ${concernText}.`);
  }

  if (req.quizType !== 'skin-type' && req.tone && req.undertone) {
    parts.push(
      `Untuk makeup, skin tone ${req.tone} dengan undertone ${req.undertone} paling menyatu dengan kandidat shade pilihan di bawah ini.`
    );
  }

  if (req.environment?.toLowerCase().includes('air-conditioned')) {
    parts.push('Karena sering berada di ruangan ber-AC, pastikan hidrasi skin barrier tetap terjaga.');
  } else if (req.environment?.toLowerCase().includes('outdoor')) {
    parts.push('Karena sering beraktivitas di luar ruangan, rutin gunakan perlindungan UV setiap pagi.');
  }

  return (
    parts.join(' ') ||
    'Berikut rekomendasi produk asli Rona Raga yang paling cocok berdasarkan profil kecantikanmu.'
  );
}

function buildFallbackTips(req: ExplainRequest): string[] {
  const tips: string[] = [];

  if (req.quizType !== 'shades') {
    if ((req.sensitivity || '').toLowerCase().includes('reactive')) {
      tips.push('Lakukan patch test terlebih dahulu dan kenalkan produk baru satu per satu.');
    } else {
      tips.push('Gunakan pembersih wajah lembut setiap pagi dan malam tanpa membuat kulit terasa tertarik.');
    }
    tips.push(
      req.environment?.toLowerCase().includes('air-conditioned')
        ? 'Kunci kelembapan dengan moisturizer ber-ceramide agar kulit tidak dehidrasi di ruangan ber-AC.'
        : 'Sesuaikan tekstur pelembap agar tetap nyaman digunakan sepanjang hari.'
    );
    tips.push('Aplikasikan sunscreen broad-spectrum setiap pagi untuk melindungi kulit dan mencegah noda menggelap.');
  }

  if (req.quizType !== 'skin-type' && req.tone && req.undertone) {
    tips.push(
      `Coba swatch shade di area rahang dengan cahaya natural untuk memastikan kecocokan ${req.tone} / ${req.undertone}.`
    );
  }

  return tips.slice(0, 4);
}

function buildFallbackResult(req: ExplainRequest): RecommendationResult {
  return {
    quizType: req.quizType,
    skinType: req.skinType,
    tone: req.tone,
    undertone: req.undertone,
    analysis: buildFallbackAnalysis(req),
    recommendations: buildFallbackItems(req.scoredProducts),
    tips: buildFallbackTips(req),
    source: 'fallback',
  };
}

export async function explainRecommendations(req: ExplainRequest): Promise<RecommendationResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  // Jika API key belum diset atau tidak ada produk untuk dijelaskan, langsung pakai fallback
  if (!apiKey || req.scoredProducts.length === 0) {
    return buildFallbackResult(req);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const productSummary = req.scoredProducts.map(sp => ({
      productId: sp.product.id,
      brand: sp.product.brand,
      name: sp.product.name,
      category: sp.product.category,
      subCategory: sp.product.sub_category,
      shade: sp.matchedShade,
      keyIngredient: sp.keyIngredient,
      matchReasons: sp.matchReasons,
    }));

    const prompt = `
Kamu adalah beauty advisor profesional Rona Raga (e-commerce skincare & makeup Indonesia).
TUGAS: Jelaskan mengapa produk-produk PILIHAN DI BAWAH ini cocok untuk customer.
ATURAN KETAT:
- JANGAN menambahkan, mengubah, atau mengarang produk di luar daftar JSON berikut.
- Jawab dalam bahasa Indonesia yang ramah, ringkas, dan jelas.
- Kembalikan HANYA JSON valid tanpa markdown tambahan.

Profil Customer:
- Quiz Type: ${req.quizType}
- Skin Type: ${req.skinType}
- Skin Tone: ${req.tone || 'Tidak diisi'}
- Undertone: ${req.undertone || 'Tidak diisi'}
- Skin Concerns: ${req.concerns?.join(', ') || 'Tidak diisi'}
- Sensitivity: ${req.sensitivity || 'Tidak diisi'}
- Environment: ${req.environment || 'Tidak diisi'}

Daftar Produk Asli Rona Raga (hasil rule-based scoring):
${JSON.stringify(productSummary, null, 2)}

Format JSON yang wajib dikembalikan:
{
  "analysis": "2-3 kalimat ringkas menganalisis profil kulit/shade customer",
  "reasonsByProductId": {
    "<productId persis dari daftar>": "1-2 kalimat alasan personal mengapa produk ini cocok"
  },
  "tips": ["tip praktis 1", "tip praktis 2", "tip praktis 3"]
}
`;

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API timeout')), GEMINI_TIMEOUT_MS)
    );

    const response = await Promise.race([model.generateContent(prompt), timeoutPromise]);
    const rawText = response.response.text();
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return buildFallbackResult(req);
    }

    const parsed = JSON.parse(jsonMatch[0]) as GeminiExplainPayload;
    const baseItems = buildFallbackItems(req.scoredProducts);

    const mergedItems = baseItems.map(item => {
      const customReason = parsed.reasonsByProductId?.[item.productId];
      return {
        ...item,
        reason:
          typeof customReason === 'string' && customReason.trim().length > 0
            ? customReason.trim()
            : item.reason,
      };
    });

    const tips =
      Array.isArray(parsed.tips) && parsed.tips.length > 0
        ? parsed.tips.filter(t => typeof t === 'string' && t.trim().length > 0).slice(0, 5)
        : buildFallbackTips(req);

    return {
      quizType: req.quizType,
      skinType: req.skinType,
      tone: req.tone,
      undertone: req.undertone,
      analysis:
        typeof parsed.analysis === 'string' && parsed.analysis.trim().length > 0
          ? parsed.analysis.trim()
          : buildFallbackAnalysis(req),
      recommendations: mergedItems,
      tips,
      source: 'gemini',
    };
  } catch (err) {
    console.warn('[BE3 Gemini fallback activated]:', err instanceof Error ? err.message : err);
    return buildFallbackResult(req);
  }
}
