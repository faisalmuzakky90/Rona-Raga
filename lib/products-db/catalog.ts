import { createClient } from '@/lib/supabase/server';

export interface ProductQueryParams {
  category?: string;
  subCategory?: string;
  group?: string;
  brand?: string;
  q?: string;
  maxPrice?: number;
  minRating?: number;
  sort?: string;
  limit?: number;
}

export interface ProductRow {
  id: string;
  brand_id: string | null;
  brand: string;
  name: string;
  short_name: string;
  category: 'skincare' | 'makeup';
  sub_category: string;
  price: number;
  original_price: number | null;
  discount: string | null;
  volume: string;
  sizes: { label: string; price: number; originalPrice?: number }[];
  rating: number;
  review_count: number;
  recommend_count: number;
  image: string;
  shade: string | null;
  description: string | null;
  benefits: string[];
  how_to_use: string[];
  ingredients: string | null;
  stock: number;
  status: 'active' | 'draft' | 'archived';
  created_at: string;
  updated_at: string;
}

export async function listProducts(params: ProductQueryParams = {}) {
  const supabase = await createClient();

  let subCategoriesForGroup: string[] | null = null;
  if (params.group) {
    const { data: groupCats, error: groupError } = await supabase
      .from('categories')
      .select('name')
      .ilike('parent_group', params.group.trim());

    if (groupError) throw new Error(groupError.message);
    subCategoriesForGroup = (groupCats ?? []).map((c) => c.name);
    if (subCategoriesForGroup.length === 0) {
      return [];
    }
  }

  let query = supabase
    .from('products')
    .select('*')
    .eq('status', 'active');

  if (params.category) {
    query = query.eq('category', params.category.toLowerCase().trim());
  }

  if (params.subCategory) {
    query = query.ilike('sub_category', params.subCategory.trim());
  } else if (subCategoriesForGroup) {
    query = query.in('sub_category', subCategoriesForGroup);
  }

  if (params.brand) {
    const brandVal = params.brand.trim();
    query = query.or(`brand_id.eq.${brandVal.toLowerCase()},brand.ilike.%${brandVal}%`);
  }

  if (params.q) {
    const kw = params.q.trim();
    query = query.or(
      `name.ilike.%${kw}%,brand.ilike.%${kw}%,sub_category.ilike.%${kw}%,description.ilike.%${kw}%`
    );
  }

  if (typeof params.maxPrice === 'number' && Number.isFinite(params.maxPrice)) {
    query = query.lte('price', params.maxPrice);
  }

  if (typeof params.minRating === 'number' && Number.isFinite(params.minRating)) {
    query = query.gte('rating', params.minRating);
  }

  switch (params.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    case 'rating':
      query = query.order('rating', { ascending: false });
      break;
    case 'popular':
    case 'bestseller':
      query = query.order('recommend_count', { ascending: false });
      break;
    case 'newest':
      query = query.order('created_at', { ascending: false });
      break;
    default:
      query = query.order('created_at', { ascending: false });
      break;
  }

  if (typeof params.limit === 'number' && Number.isFinite(params.limit) && params.limit > 0) {
    query = query.limit(Math.min(Math.floor(params.limit), 100));
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return (data ?? []) as ProductRow[];
}

export async function getProductById(id: string) {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('status', 'active')
    .maybeSingle();

  if (productError) throw new Error(productError.message);
  if (!product) return null;

  const [variantsRes, attributesRes] = await Promise.all([
    supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', id)
      .order('price', { ascending: true }),
    supabase
      .from('product_attributes')
      .select('*')
      .eq('product_id', id)
      .maybeSingle(),
  ]);

  if (variantsRes.error) throw new Error(variantsRes.error.message);
  if (attributesRes.error) throw new Error(attributesRes.error.message);

  return {
    ...(product as ProductRow),
    variants: variantsRes.data ?? [],
    attributes: attributesRes.data ?? null,
  };
}

export async function listBrands() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('brands')
    .select('id, name, logo_url')
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, type, parent_group')
    .order('type', { ascending: true })
    .order('parent_group', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}
