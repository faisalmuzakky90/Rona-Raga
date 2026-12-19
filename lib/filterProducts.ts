import { Product } from './products';
import { searchProductsFuzzy } from './fuzzySearch';

/* ============================================================
   STRUKTUR KATEGORI & SUB-KATEGORI (single source of truth)
   - Dipakai oleh: /categories, /catalogue, /categories/[slug]
   ============================================================ */

export const MAKEUP_CATEGORIES: Record<string, string[]> = {
  Face: [
    'BB & CC Cream',
    'Blush',
    'Bronzer',
    'Cake Foundation',
    'Concealer',
    'Contour',
    'Cushion',
    'Face Pallete',
    'Face Primer',
    'Foundation',
    'Highlighter',
    'Loose Powder',
    'Setting Spray',
    'Tinted Moisturizer',
  ],
  Eyes: [
    'Contact Lense',
    'Eye Tape',
    'Eyebrows',
    'Eyeliner',
    'Eyeshadows',
    'False Eyelashes',
    'Mascara',
  ],
  Lips: [
    'Lip Crayon',
    'Lip Cream',
    'Lip Gloss',
    'Lip Liner',
    'Lip Primer',
    'Lip Stain',
    'Lip Tint',
    'Lipstick',
  ],
};

export const SKINCARE_CATEGORIES: Record<string, string[]> = {
  Cleanser: ['Facial Wash', 'Micellar Water', 'Cleansing Oil', 'Cleansing Balm', 'Exfoliator'],
  Treatment: ['Face Serum', 'Essence', 'Ampoule', 'Acne Spot Treatment', 'Eye Cream', 'Sheet Mask'],
  Moisturizer: ['Day Cream', 'Night Cream', 'Gel Moisturizer', 'Sunscreen', 'Face Mist'],
};

export function getCategoryMap(category?: 'makeup' | 'skincare'): Record<string, string[]> {
  if (category === 'skincare') return SKINCARE_CATEGORIES;
  if (category === 'makeup') return MAKEUP_CATEGORIES;
  return { ...MAKEUP_CATEGORIES, ...SKINCARE_CATEGORIES };
}

export interface FilterOptions {
  products: Product[];
  category?: 'makeup' | 'skincare';
  query?: string;
  fuzzy?: boolean; // ← BARU: default false (exact match saja)
  selectedGroup?: string;
  selectedSub?: string;
  maxPrice?: number;
  minRating?: number;
}

export interface FilterResult {
  products: Product[];
  correctedQuery: string | null;
}

export function filterProducts(opts: FilterOptions): FilterResult {
  const { products, category, query, fuzzy = false, selectedGroup, selectedSub, maxPrice, minRating } = opts;

  let list = products;

  if (category) {
    list = list.filter(p => p.category === category);
  }

  if (typeof maxPrice === 'number') {
    list = list.filter(p => p.price <= maxPrice);
  }
  if (typeof minRating === 'number' && minRating > 0) {
    list = list.filter(p => p.rating >= minRating);
  }

  if (selectedSub) {
    const subL = selectedSub.toLowerCase();
    list = list.filter(p => {
      const sc = p.subCategory.toLowerCase();
      if (sc.includes(subL)) return true;
      return false;
    });
  } else if (selectedGroup) {
    const grpL = selectedGroup.toLowerCase();
    list = list.filter(p => p.subCategory.toLowerCase() === grpL || p.subCategory.toLowerCase().includes(grpL));
  }

  /* ===== Search ===== */
  if (query && query.trim()) {
    if (fuzzy) {
      const fuzzyRes = searchProductsFuzzy(list, query);
      return { products: fuzzyRes.products, correctedQuery: fuzzyRes.correctedQuery };
    }

    /* Exact match saja (substring case-insensitive) — tanpa koreksi */
    const lower = query.trim().toLowerCase();
    const exact = list.filter(
      p =>
        p.name.toLowerCase().includes(lower) ||
        p.brand.toLowerCase().includes(lower) ||
        p.shortName.toLowerCase().includes(lower)
    );
    return { products: exact, correctedQuery: null };
  }

  return { products: list, correctedQuery: null };
}