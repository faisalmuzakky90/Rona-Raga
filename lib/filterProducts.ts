import { Product } from './products';
import { searchProductsFuzzy } from './fuzzySearch';

/* ============================================================
   STRUKTUR KATEGORI & SUB-KATEGORI (single source of truth)
   - Dipakai oleh: /categories, /catalogue, /categories/[slug]
   - Jika nanti produk baru ditambah, cukup pastikan `subCategory`
     di PRODUCTS cocok dengan salah satu nama di sini.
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
  selectedGroup?: string; // mis. "Face"
  selectedSub?: string;   // mis. "Cushion", "Contact Lense"
  maxPrice?: number;
  minRating?: number;
}

export interface FilterResult {
  products: Product[];
  correctedQuery: string | null;
}

/**
 * Filter terpusat:
 * 1) kategori (makeup/skincare)
 * 2) harga & rating
 * 3) grup/sub (fleksibel: cocokkan subCategory produk ke nama grup ATAU sub-item)
 * 4) search exact → fuzzy
 */
export function filterProducts(opts: FilterOptions): FilterResult {
  const { products, category, query, selectedGroup, selectedSub, maxPrice, minRating } = opts;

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
    const grpMap = getCategoryMap(category);
    // Cari grup induk yang memuat selectedSub (untuk mendukung produk yang hanya punya subCategory = nama grup)
    const parentGroup = Object.keys(grpMap).find(g =>
      grpMap[g].some(s => s.toLowerCase() === subL)
    );

    list = list.filter(p => {
      const sc = p.subCategory.toLowerCase();
      if (sc.includes(subL)) return true;
      // Jika produk hanya punya subCategory = nama grup (mis. "Eyes"), tapi user memilih sub-item di dalam grup itu (mis. "Contact Lense"):
      // Produk dengan subCategory grup tersebut dianggap tidak cocok dengan sub-item spesifik,
      // sehingga hasil kosong (jujur). Kecuali subCategory produk memang nama sub-item.
      return false;
    });
  } else if (selectedGroup) {
    const grpL = selectedGroup.toLowerCase();
    list = list.filter(p => p.subCategory.toLowerCase() === grpL || p.subCategory.toLowerCase().includes(grpL));
  }

  if (query && query.trim()) {
    const fuzzy = searchProductsFuzzy(list, query);
    return { products: fuzzy.products, correctedQuery: fuzzy.correctedQuery };
  }

  return { products: list, correctedQuery: null };
}