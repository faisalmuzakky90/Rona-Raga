import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { removeCartItem, updateCartItem } from '@/lib/carts-db/cart';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ itemId: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { itemId } = await context.params;
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Body JSON tidak valid.' },
        { status: 400 }
      );
    }

    const patch: { qty?: number; selected?: boolean } = {};
    if (body.qty !== undefined) patch.qty = Number(body.qty);
    if (body.selected !== undefined) patch.selected = body.selected;

    const cart = await updateCartItem(auth.supabase, auth.user.id, itemId, patch);
    if (!cart) {
      return NextResponse.json(
        { success: false, message: 'Item keranjang tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: cart });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memperbarui item keranjang.';
    const status =
      message.includes('Stok') ||
      message.includes('Qty') ||
      message.includes('selected') ||
      message.includes('diperbarui')
        ? 400
        : message.includes('tidak ditemukan')
          ? 404
          : 500;
    return NextResponse.json({ success: false, message }, { status });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ itemId: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { itemId } = await context.params;
    const cart = await removeCartItem(auth.supabase, auth.user.id, itemId);

    if (!cart) {
      return NextResponse.json(
        { success: false, message: 'Item keranjang tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: cart });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghapus item keranjang.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
