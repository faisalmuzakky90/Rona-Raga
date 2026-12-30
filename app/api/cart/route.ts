import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { addOrUpsertCartItem, getCartSummary } from '@/lib/carts-db/cart';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const cart = await getCartSummary(auth.supabase, auth.user.id);
    return NextResponse.json({ success: true, data: cart });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengambil keranjang.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body.productId !== 'string' || !body.productId.trim()) {
      return NextResponse.json(
        { success: false, message: 'Field productId wajib diisi.' },
        { status: 400 }
      );
    }

    const qty = body.qty === undefined ? 1 : Number(body.qty);
    const shade = typeof body.shade === 'string' ? body.shade : '';
    const selected = typeof body.selected === 'boolean' ? body.selected : true;

    const cart = await addOrUpsertCartItem(auth.supabase, auth.user.id, {
      productId: body.productId.trim(),
      shade,
      qty,
      selected,
    });

    return NextResponse.json({ success: true, data: cart }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menambahkan item ke keranjang.';
    const status =
      message.includes('tidak ditemukan') || message.includes('tidak aktif')
        ? 404
        : message.includes('Stok') || message.includes('Qty')
          ? 400
          : 500;
    return NextResponse.json({ success: false, message }, { status });
  }
}
