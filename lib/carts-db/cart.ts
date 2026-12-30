import type { SupabaseClient } from '@supabase/supabase-js';

export interface CartProductInfo {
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
  image: string;
  stock: number;
  status: 'active' | 'draft' | 'archived';
}

export interface CartItemWithProduct {
  id: string;
  cart_id: string;
  product_id: string;
  shade: string;
  qty: number;
  selected: boolean;
  created_at: string;
  line_total: number;
  in_stock: boolean;
  product: CartProductInfo;
}

export interface CartSummary {
  cart_id: string;
  user_id: string;
  items: CartItemWithProduct[];
  item_count: number;
  selected_count: number;
  subtotal: number;
  selected_total: number;
}

type RawCartItem = {
  id: string;
  cart_id: string;
  product_id: string;
  shade: string;
  qty: number;
  selected: boolean;
  created_at: string;
  products: CartProductInfo | CartProductInfo[] | null;
};

function normalizeProduct(raw: RawCartItem['products']): CartProductInfo | null {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

export async function getOrCreateCart(supabase: SupabaseClient, userId: string) {
  const { data: existing, error: findError } = await supabase
    .from('carts')
    .select('id, user_id, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (findError) throw new Error(findError.message);
  if (existing) return existing;

  const { data: created, error: createError } = await supabase
    .from('carts')
    .insert({ user_id: userId })
    .select('id, user_id, updated_at')
    .single();

  if (createError) {
    // Handle race condition if another request created the cart simultaneously.
    const { data: retry, error: retryError } = await supabase
      .from('carts')
      .select('id, user_id, updated_at')
      .eq('user_id', userId)
      .single();
    if (retryError) throw new Error(createError.message);
    return retry;
  }

  return created;
}

export async function getCartSummary(
  supabase: SupabaseClient,
  userId: string
): Promise<CartSummary> {
  const cart = await getOrCreateCart(supabase, userId);

  const { data, error } = await supabase
    .from('cart_items')
    .select(
      `
      id,
      cart_id,
      product_id,
      shade,
      qty,
      selected,
      created_at,
      products (
        id,
        brand,
        name,
        short_name,
        category,
        sub_category,
        price,
        original_price,
        discount,
        volume,
        image,
        stock,
        status
      )
    `
    )
    .eq('cart_id', cart.id)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  const items: CartItemWithProduct[] = [];
  let subtotal = 0;
  let selectedTotal = 0;
  let itemCount = 0;
  let selectedCount = 0;

  for (const row of (data ?? []) as RawCartItem[]) {
    const product = normalizeProduct(row.products);
    if (!product) continue;

    const lineTotal = product.price * row.qty;
    const inStock = product.status === 'active' && product.stock >= row.qty;

    subtotal += lineTotal;
    itemCount += row.qty;

    if (row.selected) {
      selectedTotal += lineTotal;
      selectedCount += row.qty;
    }

    items.push({
      id: row.id,
      cart_id: row.cart_id,
      product_id: row.product_id,
      shade: row.shade ?? '',
      qty: row.qty,
      selected: row.selected,
      created_at: row.created_at,
      line_total: lineTotal,
      in_stock: inStock,
      product,
    });
  }

  return {
    cart_id: cart.id,
    user_id: userId,
    items,
    item_count: itemCount,
    selected_count: selectedCount,
    subtotal,
    selected_total: selectedTotal,
  };
}

export async function addOrUpsertCartItem(
  supabase: SupabaseClient,
  userId: string,
  input: { productId: string; shade?: string; qty?: number; selected?: boolean }
) {
  const shade = (input.shade ?? '').trim();
  const addQty = input.qty ?? 1;

  if (!Number.isInteger(addQty) || addQty <= 0) {
    throw new Error('Qty harus berupa bilangan bulat lebih dari 0.');
  }

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('id, name, stock, status')
    .eq('id', input.productId)
    .maybeSingle();

  if (productError) throw new Error(productError.message);
  if (!product || product.status !== 'active') {
    throw new Error('Produk tidak ditemukan atau tidak aktif.');
  }

  const cart = await getOrCreateCart(supabase, userId);

  const { data: existing, error: existingError } = await supabase
    .from('cart_items')
    .select('id, qty')
    .eq('cart_id', cart.id)
    .eq('product_id', input.productId)
    .eq('shade', shade)
    .maybeSingle();

  if (existingError) throw new Error(existingError.message);

  const nextQty = (existing?.qty ?? 0) + addQty;
  if (product.stock < nextQty) {
    throw new Error(
      `Stok "${product.name}" tidak mencukupi (tersisa ${product.stock}, diminta ${nextQty}).`
    );
  }

  const { error: upsertError } = await supabase.from('cart_items').upsert(
    {
      cart_id: cart.id,
      product_id: input.productId,
      shade,
      qty: nextQty,
      selected: input.selected ?? true,
    },
    { onConflict: 'cart_id,product_id,shade' }
  );

  if (upsertError) throw new Error(upsertError.message);

  await supabase
    .from('carts')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', cart.id);

  return getCartSummary(supabase, userId);
}

export async function updateCartItem(
  supabase: SupabaseClient,
  userId: string,
  itemId: string,
  patch: { qty?: number; selected?: boolean }
) {
  const cart = await getOrCreateCart(supabase, userId);

  const { data: item, error: findError } = await supabase
    .from('cart_items')
    .select('id, cart_id, product_id, qty, selected')
    .eq('id', itemId)
    .eq('cart_id', cart.id)
    .maybeSingle();

  if (findError) throw new Error(findError.message);
  if (!item) return null;

  const updates: { qty?: number; selected?: boolean } = {};

  if (patch.qty !== undefined) {
    if (!Number.isInteger(patch.qty) || patch.qty <= 0) {
      throw new Error('Qty harus berupa bilangan bulat lebih dari 0.');
    }

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, name, stock, status')
      .eq('id', item.product_id)
      .maybeSingle();

    if (productError) throw new Error(productError.message);
    if (!product || product.status !== 'active') {
      throw new Error('Produk tidak ditemukan atau tidak aktif.');
    }
    if (product.stock < patch.qty) {
      throw new Error(
        `Stok "${product.name}" tidak mencukupi (tersisa ${product.stock}, diminta ${patch.qty}).`
      );
    }

    updates.qty = patch.qty;
  }

  if (patch.selected !== undefined) {
    if (typeof patch.selected !== 'boolean') {
      throw new Error('Field selected harus boolean.');
    }
    updates.selected = patch.selected;
  }

  if (Object.keys(updates).length === 0) {
    throw new Error('Tidak ada field yang diperbarui.');
  }

  const { error: updateError } = await supabase
    .from('cart_items')
    .update(updates)
    .eq('id', itemId)
    .eq('cart_id', cart.id);

  if (updateError) throw new Error(updateError.message);

  await supabase
    .from('carts')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', cart.id);

  return getCartSummary(supabase, userId);
}

export async function removeCartItem(
  supabase: SupabaseClient,
  userId: string,
  itemId: string
) {
  const cart = await getOrCreateCart(supabase, userId);

  const { data: deleted, error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', itemId)
    .eq('cart_id', cart.id)
    .select('id')
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!deleted) return null;

  await supabase
    .from('carts')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', cart.id);

  return getCartSummary(supabase, userId);
}
