import { Product } from './products';

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Array(n + 1);
  let curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

function norm(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Cek apakah `q` adalah subsequence dari `t`
 * (semua huruf q muncul berurutan di t, boleh diselingi huruf lain).
 * Contoh: "skntf" adalah subsequence dari "skintific".
 * Syarat tambahan: panjang q minimal 40% panjang t agar tidak terlalu longgar.
 */
function isSubsequence(q: string, t: string): boolean {
  if (q.length / t.length < 0.4) return false;
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length;
}

function fuzzyMatchSingle(query: string, target: string): number {
  const q = norm(query);
  const t = norm(target);
  if (!q || !t) return Infinity;

  // 1) Substring exact → skor terbaik
  if (t.includes(q)) return 0;

  // 2) Per kata: awalan exact atau Levenshtein ≤ threshold
  const words = t.split(/[\s\-+/]+/).filter(Boolean);
  let best = Infinity;
  for (const w of words) {
    if (w.startsWith(q)) return 0;
    const dist = levenshtein(q, w);
    const threshold = Math.max(3, Math.floor(w.length * 0.6));
    if (dist <= threshold && dist < best) best = dist;
  }

  // 3) Subsequence (mis. "skntf" → "skintific")
  if (isSubsequence(q, t)) {
    const subScore = Math.max(1, Math.floor(t.length * 0.1));
    if (subScore < best) best = subScore;
  }

  // 4) Cek seluruh string dengan threshold longgar
  const fullDist = levenshtein(q, t);
  const fullThreshold = Math.max(3, Math.floor(t.length * 0.6));
  if (fullDist <= fullThreshold && fullDist < best) best = fullDist;

  return best;
}

export interface FuzzyResult {
  products: Product[];
  correctedQuery: string | null;
  score: number;
}

export function searchProductsFuzzy(products: Product[], rawQuery: string): FuzzyResult {
  const q = rawQuery.trim();
  if (!q) return { products: [], correctedQuery: null, score: 0 };

  const lower = q.toLowerCase();

  // 1) Exact / substring match dulu
  const exact = products.filter(
    p =>
      p.name.toLowerCase().includes(lower) ||
      p.brand.toLowerCase().includes(lower) ||
      p.shortName.toLowerCase().includes(lower)
  );
  if (exact.length > 0) {
    return { products: exact, correctedQuery: null, score: 0 };
  }

  // 2) Query < 3 karakter → tidak fuzzy
  if (q.length < 3) {
    return { products: [], correctedQuery: null, score: Infinity };
  }

  // 3) Fuzzy match
  const scored = products
    .map(p => {
      const dBrand = fuzzyMatchSingle(q, p.brand);
      const dName = fuzzyMatchSingle(q, p.name);
      const dShort = fuzzyMatchSingle(q, p.shortName);
      const best = Math.min(dBrand, dName, dShort);
      return { product: p, score: best };
    })
    .filter(x => x.score !== Infinity)
    .sort((a, b) => a.score - b.score);

  if (scored.length === 0) {
    return { products: [], correctedQuery: null, score: Infinity };
  }

  const minScore = scored[0].score;
  const top = scored.filter(x => x.score <= minScore).map(x => x.product);

  const topBrand = top[0].brand;
  const brandMatches = fuzzyMatchSingle(q, topBrand) <= minScore;
  const correctedQuery = brandMatches ? topBrand : top[0].name;

  return {
    products: top,
    correctedQuery: correctedQuery.toLowerCase() === lower ? null : correctedQuery,
    score: minScore,
  };
}