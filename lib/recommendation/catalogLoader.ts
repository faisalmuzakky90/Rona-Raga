// ============================================================================
// BE 3 — Catalog Loader (baca D2 milik BE 2 dari Supabase)
// Jika tabel products milik BE 2 belum tersedia atau masih kosong selama masa dev,
// otomatis fallback sementara ke MOCK_CATALOG_PRODUCTS agar BE 3 tetap bisa diuji.
// ============================================================================

import type { SupabaseClient } from '@supabase/supabase-js';
import { MOCK_CATALOG_PRODUCTS } from './mockProducts';
import type { CatalogProduct, ProductAttributesRow, ProductVariantRow } from './types';

interface RawProductRow {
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
  rating: number | string | null;
  review_count: number | null;
  recommend_count: number | null;
  image: string;
  shade: string | null;
  description: string | null;
  benefits: unknown;
  ingredients: string | null;
  stock: number | null;
  status: 'active' | 'draft' | 'archived';
  product_attributes?: ProductAttributesRow | ProductAttributesRow[] | null;
  product_variants?: ProductVariantRow[] | null;
}

export async function loadCatalogProducts(
  supabase: SupabaseClient
): Promise<{ products: CatalogProduct[]; catalogSource: 'supabase' | 'mock' }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        `
        id, brand, name, short_name, category, sub_category,
        price, original_price, discount, volume,
        rating, review_count, recommend_count,
        image, shade, description, benefits, ingredients, stock, status,
        product_attributes (
          skin_types, concerns, sensitivity_safe, key_ingredients,
          fragrance_free, skin_tones, undertones, finish, coverage
        ),
        product_variants (
          id, product_id, label, shade, tone, undertone,
          price, original_price, stock
        )
      `
      )
      .eq('status', 'active')
      .gt('stock', 0);

    if (error) {
      console.warn('[BE3 catalogLoader] Tabel D2 belum siap, pakai mock sementara:', error.message);
      return { products: MOCK_CATALOG_PRODUCTS, catalogSource: 'mock' };
    }

    if (!data || data.length === 0) {
      console.warn('[BE3 catalogLoader] Tabel products masih kosong, pakai mock sementara.');
      return { products: MOCK_CATALOG_PRODUCTS, catalogSource: 'mock' };
    }

    const normalized: CatalogProduct[] = (data as unknown as RawProductRow[]).map(row => {
      const rawAttr = row.product_attributes;
      const attrObj = Array.isArray(rawAttr) ? (rawAttr[0] ?? null) : (rawAttr ?? null);

      return {
        id: row.id,
        brand: row.brand,
        name: row.name,
        short_name: row.short_name,
        category: row.category,
        sub_category: row.sub_category,
        price: Number(row.price) || 0,
        original_price: row.original_price != null ? Number(row.original_price) : null,
        discount: row.discount ?? null,
        volume: row.volume,
        rating: Number(row.rating) || 0,
        review_count: Number(row.review_count) || 0,
        recommend_count: Number(row.recommend_count) || 0,
        image: row.image,
        shade: row.shade ?? null,
        description: row.description ?? null,
        benefits: Array.isArray(row.benefits)
          ? row.benefits.filter((b): b is string => typeof b === 'string')
          : [],
        ingredients: row.ingredients ?? null,
        stock: Number(row.stock) || 0,
        status: row.status,
        attributes: attrObj
          ? {
              skin_types: attrObj.skin_types ?? [],
              concerns: attrObj.concerns ?? [],
              sensitivity_safe: attrObj.sensitivity_safe ?? true,
              key_ingredients: attrObj.key_ingredients ?? [],
              fragrance_free: attrObj.fragrance_free ?? false,
              skin_tones: attrObj.skin_tones ?? [],
              undertones: attrObj.undertones ?? [],
              finish: attrObj.finish ?? null,
              coverage: attrObj.coverage ?? null,
            }
          : null,
        variants: Array.isArray(row.product_variants) ? row.product_variants : [],
      };
    });

    return { products: normalized, catalogSource: 'supabase' };
  } catch (err) {
    console.warn(
      '[BE3 catalogLoader] Gagal baca D2, pakai mock sementara:',
      err instanceof Error ? err.message : err
    );
    return { products: MOCK_CATALOG_PRODUCTS, catalogSource: 'mock' };
  }
}
