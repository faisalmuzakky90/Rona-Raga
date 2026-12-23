import type { Product } from '@/lib/products';

export interface ProductFormValues {
  id?: string;
  name: string;
  brand: string;
  category: 'makeup' | 'skincare';
  subCategory: string;
  price: string; // string dari input, convert ke number saat save
  originalPrice: string;
  discount: string;
  volume: string;
  image: string;
  shade: string;
  stock: string;
  status: 'active' | 'draft' | 'archived';
  description: string;
  ingredients: string;
  benefits: string; // newline-separated
  howToUse: string; // newline-separated
}

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  name: '',
  brand: '',
  category: 'skincare',
  subCategory: '',
  price: '',
  originalPrice: '',
  discount: '',
  volume: '',
  image: '',
  shade: '',
  stock: '0',
  status: 'draft',
  description: '',
  ingredients: '',
  benefits: '',
  howToUse: '',
};

export function validateProductForm(v: ProductFormValues): Record<string, string> {
  const e: Record<string, string> = {};
  if (!v.name.trim()) e.name = 'Name is required.';
  else if (v.name.trim().length < 3) e.name = 'Name must be at least 3 characters.';
  if (!v.brand.trim()) e.brand = 'Brand is required.';
  if (!v.subCategory.trim()) e.subCategory = 'Subcategory is required.';

  const priceNum = Number(v.price);
  if (!v.price.trim()) e.price = 'Price is required.';
  else if (Number.isNaN(priceNum) || priceNum <= 0) e.price = 'Price must be greater than 0.';

  if (v.originalPrice.trim()) {
    const op = Number(v.originalPrice);
    if (Number.isNaN(op) || op <= 0) e.originalPrice = 'Original price must be a positive number.';
  }

  if (!v.volume.trim()) e.volume = 'Volume is required.';

  const stockNum = Number(v.stock);
  if (v.stock.trim() === '') e.stock = 'Stock is required.';
  else if (Number.isNaN(stockNum) || stockNum < 0) e.stock = 'Stock must be 0 or more.';

  if (v.image.trim() && !/^(https?:\/\/|\/)/.test(v.image.trim())) {
    e.image = 'Image must be a URL (http...) or path starting with /.';
  }

  return e;
}

/** Ubah form values → Product (siap disimpan ke localStorage) */
export function formValuesToProduct(v: ProductFormValues): Product {
  const price = Number(v.price);
  const originalPrice = v.originalPrice.trim() ? Number(v.originalPrice) : undefined;
  const discount =
    v.discount.trim() ||
    (originalPrice && originalPrice > price
      ? `-${Math.round(((originalPrice - price) / originalPrice) * 100)}%`
      : undefined);

  const benefits = v.benefits
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
  const howToUse = v.howToUse
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);

  return {
    id: v.id || slugifyId(v.name, v.brand),
    brand: v.brand.trim(),
    name: v.name.trim(),
    shortName: v.name.trim().length > 22 ? v.name.trim().slice(0, 22) + '...' : v.name.trim(),
    category: v.category,
    subCategory: v.subCategory.trim(),
    price,
    priceFormatted: 'Rp' + price.toLocaleString('id-ID'),
    originalPrice,
    originalPriceFormatted: originalPrice ? 'Rp' + originalPrice.toLocaleString('id-ID') : undefined,
    discount,
    volume: v.volume.trim(),
    rating: 0,
    reviewCount: 0,
    recommendCount: 0,
    image: v.image.trim() || '/images/product-img.png',
    shade: v.shade.trim() || undefined,
    description: v.description.trim() || undefined,
    benefits: benefits.length > 0 ? benefits : undefined,
    howToUse: howToUse.length > 0 ? howToUse : undefined,
    ingredients: v.ingredients.trim() || undefined,
    stock: Number(v.stock),
    status: v.status,
  };
}

export function productToFormValues(p: Product): ProductFormValues {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    subCategory: p.subCategory,
    price: String(p.price),
    originalPrice: p.originalPrice ? String(p.originalPrice) : '',
    discount: p.discount || '',
    volume: p.volume,
    image: p.image,
    shade: p.shade || '',
    stock: String(p.stock ?? 0),
    status: p.status || 'active',
    description: p.description || '',
    ingredients: p.ingredients || '',
    benefits: (p.benefits || []).join('\n'),
    howToUse: (p.howToUse || []).join('\n'),
  };
}

function slugifyId(name: string, brand: string): string {
  const base = `${brand} ${name}`.toLowerCase();
  const slug = base
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  // suffix pendek supaya unik
  const suffix = Math.floor(Math.random() * 9000 + 1000);
  return `${slug}-${suffix}`;
}