export interface Product {
  id: string;
  brand: string;
  name: string;
  shortName: string;
  category: 'makeup' | 'skincare';
  subCategory: string;
  price: number;
  priceFormatted: string;
  originalPrice?: number;
  originalPriceFormatted?: string;
  discount?: string;
  volume: string;
  sizes?: { label: string; price: number; originalPrice?: number }[];
  rating: number;
  reviewCount: number;
  recommendCount: number;
  image: string;
  shade?: string;
  description?: string;
  benefits?: string[];
  howToUse?: string[];
  ingredients?: string;

  // === Baru (opsional, tidak breaking 7 produk existing) ===
  stock?: number;
  status?: 'active' | 'draft' | 'archived';
}

export const PRODUCTS: Product[] = [
  {
    id: 'skintific-niacinamide-serum',
    brand: 'SKINTIFIC',
    name: '10% Niacinamide Serum',
    shortName: '10% Niacinamide Serum',
    category: 'skincare',
    subCategory: 'Face Serum',
    price: 117000,
    priceFormatted: 'Rp117.000',
    originalPrice: 195000,
    originalPriceFormatted: 'Rp195.000',
    discount: '-40%',
    volume: '20 ml',
    sizes: [
      { label: '20 ml', price: 117000, originalPrice: 195000 },
      { label: '50 ml', price: 189000, originalPrice: 289000 },
    ],
    rating: 4.7,
    reviewCount: 2472,
    recommendCount: 2463,
    image: '/images/skintific-serum-new.png',
    description:
      'Face serum dengan Royal DSM Niacinamide, Hyaluronic Acid, Ceramide, Centella, dan AHA yang bantu mencerahkan kulit, meratakan warna kulit, sekaligus menjaga skin barrier dan kelembapan.',
    benefits: [
      'Hyaluronic Acid, menghidrasi dan menjaga kelembapan kulit',
      'Ceramide, menjaga skin barrier tetap sehat',
      'Centella, menenangkan kulit',
      'Niacinamide, mencerahkan dan meratakan tampilan warna kulit',
      'AHA, mengangkat sel kulit mati',
      'Targeted Skin Care, merawat permasalahan kulit secara spesifik',
    ],
    howToUse: [
      'Bersihkan wajah, lalu gunakan toner.',
      'Aplikasikan beberapa tetes pada area wajah dan leher.',
      'Ratakan dan tepuk perlahan hingga meresap, lalu lanjutkan dengan pelembap.',
      'Gunakan sunscreen pada pagi hari.',
    ],
    ingredients: 'Royal DSM Niacinamide 10%, Hyaluronic Acid, Ceramide, Centella, dan AHA.',
    stock: 25,
    status: 'active',
  },
  {
    id: 'the-ordinary-niacinamide',
    brand: 'The Ordinary',
    name: 'Ordinary Niacinamide 10% + Zinc 1% Serum',
    shortName: 'Ordinary Niacinami...',
    category: 'skincare',
    subCategory: 'Face Serum',
    price: 92000,
    priceFormatted: 'Rp 92.000',
    volume: '30 mL',
    rating: 5.0,
    reviewCount: 1840,
    recommendCount: 1790,
    image: '/images/product-img.png',
    description:
      'High-strength vitamin and mineral blemish formula with 10% Niacinamide and 1% Zinc PCA to visibly regulate sebum and minimize pores.',
    howToUse: ['Apply to entire face morning and evening before heavier creams.'],
    ingredients: 'Aqua, Niacinamide, Pentylene Glycol, Zinc PCA, Dimethyl Isosorbide.',
    stock: 15,
    status: 'active',
  },
  {
    id: 'make-over-two-way-cake',
    brand: 'Make Over',
    name: 'Perfect Cover Two Way Cake',
    shortName: 'Perfect Cover Two ...',
    category: 'makeup',
    subCategory: 'Face',
    price: 87000,
    priceFormatted: 'Rp 87.000',
    volume: '12 gr',
    rating: 4.9,
    reviewCount: 1520,
    recommendCount: 1480,
    image: '/images/skintific-cleanser.png',
    description:
      'Ultra-fine compact powder with high coverage that blends smoothly to give a flawless matte finish all day.',
    howToUse: ['Apply evenly on face using the included sponge, dry or damp.'],
    ingredients: 'Talc, Mica, Titanium Dioxide, Dimethicone, Squalane.',
    stock: 8,
    status: 'active',
  },
  {
    id: 'timephoria-navi-eyeshadow',
    brand: 'TIMEPHORIA',
    name: 'Navi Eyeshadow Palette',
    shortName: 'Navi Eyeshadow Palette',
    category: 'makeup',
    subCategory: 'Eyes',
    price: 149250,
    priceFormatted: 'Rp149.250',
    originalPrice: 199000,
    originalPriceFormatted: 'Rp199.000',
    discount: '-25%',
    volume: '12 gr',
    shade: '001 Abyss',
    rating: 4.8,
    reviewCount: 640,
    recommendCount: 615,
    image: '/images/navi-eyeshadow-new.jpeg',
    description:
      'Multi-finish eyeshadow palette featuring velvety mattes and luminous shimmers in cool cosmic tones.',
    howToUse: ['Apply matte shades to crease and shimmer shades to lid with brush or finger.'],
    ingredients: 'Mica, Talc, Silica, Dimethicone, Magnesium Stearate.',
    stock: 0,
    status: 'active',
  },
  {
    id: 'illiyoon-ceramide-lotion',
    brand: 'ILLIYOON',
    name: 'Ceramide Ato Lotion',
    shortName: 'Ceramide Ato Lotion',
    category: 'skincare',
    subCategory: 'Moisturizer',
    price: 194250,
    priceFormatted: 'Rp194.250',
    originalPrice: 259000,
    originalPriceFormatted: 'Rp259.000',
    discount: '-25%',
    volume: '350 ml',
    rating: 4.8,
    reviewCount: 980,
    recommendCount: 940,
    image: '/images/ceramide-lotion-new.jpeg',
    description:
      'Gentle barrier-strengthening moisturizing lotion formulated with Ceramide Skin Complex.',
    stock: 12,
    status: 'active',
  },
  {
    id: 'skintific-brightening-cleanser',
    brand: 'SKINTIFIC',
    name: 'Niacinamide Brightening Cleanser',
    shortName: 'Niacinamide Brightening...',
    category: 'skincare',
    subCategory: 'Cleanser',
    price: 93400,
    priceFormatted: 'Rp93.400',
    originalPrice: 159000,
    originalPriceFormatted: 'Rp159.000',
    discount: '-40%',
    volume: '80 ml',
    rating: 4.9,
    reviewCount: 1120,
    recommendCount: 1090,
    image: '/images/skintific-brightening-cleanser-new.jpeg',
    description:
      'Creamy facial cleanser infused with Niacinamide and Alpha Arbutin for brighter, clean skin.',
    stock: 20,
    status: 'active',
  },
  {
    id: 'skintific-moisture-gel',
    brand: 'SKINTIFIC',
    name: '5X Niacinamide Brightening Moisture Gel',
    shortName: '5X Niacinamide Brighten...',
    category: 'skincare',
    subCategory: 'Moisturizer',
    price: 135650,
    priceFormatted: 'Rp135.650',
    originalPrice: 219000,
    originalPriceFormatted: 'Rp219.000',
    discount: '-38%',
    volume: '30 gr',
    rating: 4.7,
    reviewCount: 1340,
    recommendCount: 1290,
    image: '/images/skintific-moisture-gel-new.jpeg',
    description:
      'Lightweight gel moisturizer with MSH Niacinamide, Alpha Arbutin, and Tranexamic Acid.',
    stock: 18,
    status: 'active',
  },
];

export function formatRupiah(amount: number): string {
  return 'Rp' + amount.toLocaleString('id-ID');
}

/* ===== Admin product store (localStorage) ===== */

const LS_ADMIN_PRODUCTS = 'rr_admin_products';

export function getAdminProducts(): Product[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_ADMIN_PRODUCTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Product[]) : [];
  } catch {
    return [];
  }
}

export function saveAdminProducts(list: Product[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LS_ADMIN_PRODUCTS, JSON.stringify(list));
  } catch {}
}

/**
 * Gabungan produk statis + produk admin.
 * Produk admin dengan id sama akan menimpa produk statis (jadi admin bisa "edit" produk dummy).
 */
export function getAllProducts(): Product[] {
  const admin = getAdminProducts();
  const adminIds = new Set(admin.map(p => p.id));
  const merged = PRODUCTS.filter(p => !adminIds.has(p.id)).concat(admin);
  // Sembunyikan produk archived dari katalog user
  return merged.filter(p => p.status !== 'archived');
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function isOutOfStock(p: Product): boolean {
  // Kalau stock undefined → anggap tersedia (produk lama)
  return typeof p.stock === 'number' && p.stock <= 0;
}

export function normalizeApiProduct(raw: any): Product {
  const price = Number(raw.price ?? 0);
  const safePrice = Number.isFinite(price) ? price : 0;
  const rawOriginalPrice = raw.originalPrice ?? raw.original_price;
  const originalPrice =
    rawOriginalPrice !== null && rawOriginalPrice !== undefined && Number.isFinite(Number(rawOriginalPrice))
      ? Number(rawOriginalPrice)
      : undefined;
  const normalizedSizes = Array.isArray(raw.sizes)
    ? raw.sizes
        .filter((s: any) => s && typeof s === 'object')
        .map((s: any) => ({
          label: String(s.label ?? raw.volume ?? ''),
          price: Number.isFinite(Number(s.price)) ? Number(s.price) : safePrice,
          originalPrice:
            s.originalPrice !== null && s.originalPrice !== undefined && Number.isFinite(Number(s.originalPrice))
              ? Number(s.originalPrice)
              : undefined,
        }))
    : [];

  return {
    ...raw,
    price: safePrice,
    shortName: raw.shortName ?? raw.short_name ?? raw.name ?? '',
    subCategory: raw.subCategory ?? raw.sub_category ?? '',
    volume: raw.volume ?? '',
    sizes: normalizedSizes.length > 0 ? normalizedSizes : undefined,
    priceFormatted: raw.priceFormatted ?? formatRupiah(safePrice),
    originalPrice,
    originalPriceFormatted:
    raw.originalPriceFormatted ?? (originalPrice !== undefined ? formatRupiah(originalPrice) : undefined),
    rating: Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : 0,
    reviewCount: Number(raw.reviewCount ?? raw.review_count ?? 0) || 0,
    recommendCount: Number(raw.recommendCount ?? raw.recommend_count ?? 0) || 0,
    benefits: Array.isArray(raw.benefits) && raw.benefits.length > 0 ? raw.benefits : undefined,
    howToUse:
      Array.isArray(raw.howToUse ?? raw.how_to_use) &&
      (raw.howToUse ?? raw.how_to_use).length > 0
        ? (raw.howToUse ?? raw.how_to_use)
        : undefined,
  };
}

export async function fetchCatalogProducts(): Promise<Product[]> {
  try {
    const res = await fetch('/api/products', { credentials: 'same-origin' });
    const json = await res.json();
    if (res.ok && json?.success && Array.isArray(json.data) && json.data.length > 0) {
      return json.data.map(normalizeApiProduct);
    }
  } catch {}
  return getAllProducts();
}