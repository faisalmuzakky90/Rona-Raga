import type { SupabaseClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export class AdminCatalogError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function handleAdminCatalogError(err: unknown, fallbackMessage: string) {
  if (err instanceof AdminCatalogError) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: err.status }
    );
  }
  const message = err instanceof Error ? err.message : fallbackMessage;
  return NextResponse.json({ success: false, message }, { status: 500 });
}

function throwPgError(error: { code?: string; message: string }, entity: string): never {
  switch (error.code) {
    case '23505':
      throw new AdminCatalogError(`${entity} dengan ID/nama tersebut sudah ada.`, 409);
    case '23503':
      throw new AdminCatalogError(
        `Referensi data tidak valid atau ${entity} masih digunakan oleh data lain.`,
        400
      );
    case '22P02':
      throw new AdminCatalogError(`Format input ${entity} tidak valid.`, 400);
    case '23514':
      throw new AdminCatalogError(`Nilai field ${entity} melanggar batasan validasi.`, 400);
    default:
      throw new AdminCatalogError(error.message, 500);
  }
}

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const VALID_CATEGORIES = new Set(['skincare', 'makeup']);
const VALID_STATUSES = new Set(['active', 'draft', 'archived']);

// =============================================================================
// Products
// =============================================================================

export async function listAllProductsAdmin(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throwPgError(error, 'produk');
  return data ?? [];
}

export async function createProductAdmin(
  supabase: SupabaseClient,
  body: Record<string, unknown>
) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const brand = typeof body.brand === 'string' ? body.brand.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim().toLowerCase() : '';
  const subCategory =
    typeof body.sub_category === 'string'
      ? body.sub_category.trim()
      : typeof body.subCategory === 'string'
        ? body.subCategory.trim()
        : '';
  const volume = typeof body.volume === 'string' ? body.volume.trim() : '';
  const image = typeof body.image === 'string' ? body.image.trim() : '';
  const price = Number(body.price);
  const stock = body.stock === undefined ? 0 : Number(body.stock);
  const status = typeof body.status === 'string' ? body.status.trim() : 'active';

  const rawId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : name;
  const id = slugifyId(rawId);

  if (!id) throw new AdminCatalogError('Field id atau name wajib diisi.', 400);
  if (!name) throw new AdminCatalogError('Field name wajib diisi.', 400);
  if (!brand) throw new AdminCatalogError('Field brand wajib diisi.', 400);
  if (!VALID_CATEGORIES.has(category)) {
    throw new AdminCatalogError('Field category harus "skincare" atau "makeup".', 400);
  }
  if (!subCategory) throw new AdminCatalogError('Field sub_category wajib diisi.', 400);
  if (!volume) throw new AdminCatalogError('Field volume wajib diisi.', 400);
  if (!image) throw new AdminCatalogError('Field image wajib diisi.', 400);
  if (!Number.isInteger(price) || price < 0) {
    throw new AdminCatalogError('Field price harus bilangan bulat >= 0.', 400);
  }
  if (!Number.isInteger(stock) || stock < 0) {
    throw new AdminCatalogError('Field stock harus bilangan bulat >= 0.', 400);
  }
  if (!VALID_STATUSES.has(status)) {
    throw new AdminCatalogError('Field status harus "active", "draft", atau "archived".', 400);
  }

  const brandId =
    typeof body.brand_id === 'string' && body.brand_id.trim()
      ? slugifyId(body.brand_id)
      : slugifyId(brand);

  const payload = {
    id,
    brand_id: brandId || null,
    brand,
    name,
    short_name:
      typeof body.short_name === 'string' && body.short_name.trim()
        ? body.short_name.trim()
        : name,
    category,
    sub_category: subCategory,
    price,
    original_price:
      body.original_price !== undefined && body.original_price !== null
        ? Math.max(0, Math.floor(Number(body.original_price)))
        : null,
    discount: typeof body.discount === 'string' ? body.discount : null,
    volume,
    sizes: Array.isArray(body.sizes) ? body.sizes : [],
    image,
    shade: typeof body.shade === 'string' ? body.shade : null,
    description: typeof body.description === 'string' ? body.description : null,
    benefits: Array.isArray(body.benefits) ? body.benefits : [],
    how_to_use: Array.isArray(body.how_to_use) ? body.how_to_use : [],
    ingredients: typeof body.ingredients === 'string' ? body.ingredients : null,
    stock,
    status,
  };

  const { data, error } = await supabase
    .from('products')
    .insert(payload)
    .select('*')
    .single();

  if (error) throwPgError(error, 'produk');
  return data;
}

export async function updateProductAdmin(
  supabase: SupabaseClient,
  id: string,
  body: Record<string, unknown>
) {
  const updates: Record<string, unknown> = {};

  if (body.brand_id !== undefined) updates.brand_id = body.brand_id;
  if (body.brand !== undefined) updates.brand = String(body.brand).trim();
  if (body.name !== undefined) updates.name = String(body.name).trim();
  if (body.short_name !== undefined) updates.short_name = String(body.short_name).trim();
  if (body.category !== undefined) {
    const cat = String(body.category).trim().toLowerCase();
    if (!VALID_CATEGORIES.has(cat)) {
      throw new AdminCatalogError('Field category harus "skincare" atau "makeup".', 400);
    }
    updates.category = cat;
  }
  if (body.sub_category !== undefined) updates.sub_category = String(body.sub_category).trim();
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isInteger(price) || price < 0) {
      throw new AdminCatalogError('Field price harus bilangan bulat >= 0.', 400);
    }
    updates.price = price;
  }
  if (body.original_price !== undefined) {
    updates.original_price =
      body.original_price === null ? null : Math.max(0, Math.floor(Number(body.original_price)));
  }
  if (body.discount !== undefined) updates.discount = body.discount;
  if (body.volume !== undefined) updates.volume = String(body.volume).trim();
  if (body.sizes !== undefined) updates.sizes = body.sizes;
  if (body.image !== undefined) updates.image = String(body.image).trim();
  if (body.shade !== undefined) updates.shade = body.shade;
  if (body.description !== undefined) updates.description = body.description;
  if (body.benefits !== undefined) updates.benefits = body.benefits;
  if (body.how_to_use !== undefined) updates.how_to_use = body.how_to_use;
  if (body.ingredients !== undefined) updates.ingredients = body.ingredients;
  if (body.stock !== undefined) {
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new AdminCatalogError('Field stock harus bilangan bulat >= 0.', 400);
    }
    updates.stock = stock;
  }
  if (body.status !== undefined) {
    const status = String(body.status).trim();
    if (!VALID_STATUSES.has(status)) {
      throw new AdminCatalogError('Field status harus "active", "draft", atau "archived".', 400);
    }
    updates.status = status;
  }

  if (Object.keys(updates).length === 0) {
    throw new AdminCatalogError('Tidak ada field produk yang diperbarui.', 400);
  }

  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throwPgError(error, 'produk');
  if (!data) throw new AdminCatalogError('Produk tidak ditemukan.', 404);
  return data;
}

export async function deleteProductAdmin(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throwPgError(error, 'produk');
  if (!data) throw new AdminCatalogError('Produk tidak ditemukan.', 404);
  return data;
}

// =============================================================================
// Product Variants
// =============================================================================

export async function createVariantAdmin(
  supabase: SupabaseClient,
  productId: string,
  body: Record<string, unknown>
) {
  const price = Number(body.price);
  const stock = body.stock === undefined ? 0 : Number(body.stock);

  if (!Number.isInteger(price) || price < 0) {
    throw new AdminCatalogError('Field price varian harus bilangan bulat >= 0.', 400);
  }
  if (!Number.isInteger(stock) || stock < 0) {
    throw new AdminCatalogError('Field stock varian harus bilangan bulat >= 0.', 400);
  }

  const { data, error } = await supabase
    .from('product_variants')
    .insert({
      product_id: productId,
      label: typeof body.label === 'string' ? body.label.trim() : null,
      shade: typeof body.shade === 'string' ? body.shade.trim() : null,
      tone: typeof body.tone === 'string' ? body.tone.trim() : null,
      undertone: typeof body.undertone === 'string' ? body.undertone.trim() : null,
      price,
      original_price:
        body.original_price !== undefined && body.original_price !== null
          ? Math.max(0, Math.floor(Number(body.original_price)))
          : null,
      stock,
    })
    .select('*')
    .single();

  if (error) throwPgError(error, 'varian produk');
  return data;
}

export async function updateVariantAdmin(
  supabase: SupabaseClient,
  productId: string,
  variantId: string,
  body: Record<string, unknown>
) {
  const updates: Record<string, unknown> = {};
  if (body.label !== undefined) updates.label = body.label;
  if (body.shade !== undefined) updates.shade = body.shade;
  if (body.tone !== undefined) updates.tone = body.tone;
  if (body.undertone !== undefined) updates.undertone = body.undertone;
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isInteger(price) || price < 0) {
      throw new AdminCatalogError('Field price varian harus bilangan bulat >= 0.', 400);
    }
    updates.price = price;
  }
  if (body.original_price !== undefined) {
    updates.original_price =
      body.original_price === null ? null : Math.max(0, Math.floor(Number(body.original_price)));
  }
  if (body.stock !== undefined) {
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new AdminCatalogError('Field stock varian harus bilangan bulat >= 0.', 400);
    }
    updates.stock = stock;
  }

  if (Object.keys(updates).length === 0) {
    throw new AdminCatalogError('Tidak ada field varian yang diperbarui.', 400);
  }

  const { data, error } = await supabase
    .from('product_variants')
    .update(updates)
    .eq('id', variantId)
    .eq('product_id', productId)
    .select('*')
    .maybeSingle();

  if (error) throwPgError(error, 'varian produk');
  if (!data) throw new AdminCatalogError('Varian produk tidak ditemukan.', 404);
  return data;
}

export async function deleteVariantAdmin(
  supabase: SupabaseClient,
  productId: string,
  variantId: string
) {
  const { data, error } = await supabase
    .from('product_variants')
    .delete()
    .eq('id', variantId)
    .eq('product_id', productId)
    .select('id')
    .maybeSingle();

  if (error) throwPgError(error, 'varian produk');
  if (!data) throw new AdminCatalogError('Varian produk tidak ditemukan.', 404);
  return data;
}

// =============================================================================
// Product Attributes
// =============================================================================

export async function upsertAttributesAdmin(
  supabase: SupabaseClient,
  productId: string,
  body: Record<string, unknown>
) {
  const payload = {
    product_id: productId,
    skin_types: Array.isArray(body.skin_types) ? body.skin_types : [],
    concerns: Array.isArray(body.concerns) ? body.concerns : [],
    sensitivity_safe:
      typeof body.sensitivity_safe === 'boolean' ? body.sensitivity_safe : true,
    key_ingredients: Array.isArray(body.key_ingredients) ? body.key_ingredients : [],
    fragrance_free:
      typeof body.fragrance_free === 'boolean' ? body.fragrance_free : false,
    skin_tones: Array.isArray(body.skin_tones) ? body.skin_tones : [],
    undertones: Array.isArray(body.undertones) ? body.undertones : [],
    finish: typeof body.finish === 'string' ? body.finish : null,
    coverage: typeof body.coverage === 'string' ? body.coverage : null,
  };

  const { data, error } = await supabase
    .from('product_attributes')
    .upsert(payload, { onConflict: 'product_id' })
    .select('*')
    .single();

  if (error) throwPgError(error, 'atribut produk');
  return data;
}

export async function deleteAttributesAdmin(
  supabase: SupabaseClient,
  productId: string
) {
  const { data, error } = await supabase
    .from('product_attributes')
    .delete()
    .eq('product_id', productId)
    .select('id')
    .maybeSingle();

  if (error) throwPgError(error, 'atribut produk');
  if (!data) throw new AdminCatalogError('Atribut produk tidak ditemukan.', 404);
  return data;
}

// =============================================================================
// Brands
// =============================================================================

export async function createBrandAdmin(
  supabase: SupabaseClient,
  body: Record<string, unknown>
) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const rawId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : name;
  const id = slugifyId(rawId);

  if (!id || !name) {
    throw new AdminCatalogError('Field name (dan/atau id) brand wajib diisi.', 400);
  }

  const { data, error } = await supabase
    .from('brands')
    .insert({
      id,
      name,
      logo_url: typeof body.logo_url === 'string' ? body.logo_url.trim() : null,
    })
    .select('*')
    .single();

  if (error) throwPgError(error, 'brand');
  return data;
}

export async function updateBrandAdmin(
  supabase: SupabaseClient,
  id: string,
  body: Record<string, unknown>
) {
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = String(body.name).trim();
  if (body.logo_url !== undefined) updates.logo_url = body.logo_url;

  if (Object.keys(updates).length === 0) {
    throw new AdminCatalogError('Tidak ada field brand yang diperbarui.', 400);
  }

  const { data, error } = await supabase
    .from('brands')
    .update(updates)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throwPgError(error, 'brand');
  if (!data) throw new AdminCatalogError('Brand tidak ditemukan.', 404);
  return data;
}

export async function deleteBrandAdmin(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from('brands')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throwPgError(error, 'brand');
  if (!data) throw new AdminCatalogError('Brand tidak ditemukan.', 404);
  return data;
}

// =============================================================================
// Categories
// =============================================================================

export async function createCategoryAdmin(
  supabase: SupabaseClient,
  body: Record<string, unknown>
) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const type = typeof body.type === 'string' ? body.type.trim().toLowerCase() : '';
  const parentGroup =
    typeof body.parent_group === 'string'
      ? body.parent_group.trim()
      : typeof body.parentGroup === 'string'
        ? body.parentGroup.trim()
        : '';
  const rawId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : name;
  const id = slugifyId(rawId);

  if (!id || !name) {
    throw new AdminCatalogError('Field name (dan/atau id) kategori wajib diisi.', 400);
  }
  if (!VALID_CATEGORIES.has(type)) {
    throw new AdminCatalogError('Field type harus "skincare" atau "makeup".', 400);
  }
  if (!parentGroup) {
    throw new AdminCatalogError('Field parent_group wajib diisi.', 400);
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({
      id,
      name,
      type,
      parent_group: parentGroup,
    })
    .select('*')
    .single();

  if (error) throwPgError(error, 'kategori');
  return data;
}

export async function updateCategoryAdmin(
  supabase: SupabaseClient,
  id: string,
  body: Record<string, unknown>
) {
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = String(body.name).trim();
  if (body.type !== undefined) {
    const type = String(body.type).trim().toLowerCase();
    if (!VALID_CATEGORIES.has(type)) {
      throw new AdminCatalogError('Field type harus "skincare" atau "makeup".', 400);
    }
    updates.type = type;
  }
  if (body.parent_group !== undefined) updates.parent_group = String(body.parent_group).trim();
  if (body.parentGroup !== undefined) updates.parent_group = String(body.parentGroup).trim();

  if (Object.keys(updates).length === 0) {
    throw new AdminCatalogError('Tidak ada field kategori yang diperbarui.', 400);
  }

  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throwPgError(error, 'kategori');
  if (!data) throw new AdminCatalogError('Kategori tidak ditemukan.', 404);
  return data;
}

export async function deleteCategoryAdmin(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throwPgError(error, 'kategori');
  if (!data) throw new AdminCatalogError('Kategori tidak ditemukan.', 404);
  return data;
}
