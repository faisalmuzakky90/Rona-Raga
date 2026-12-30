import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { getCartSummary } from '@/lib/carts-db/cart';

const DEFAULT_SHIPPING = 18000;

function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 900) + 100);
  return `RR-${yy}${mm}${dd}-${rand}`;
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json().catch(() => null);
    const paymentMethod =
      typeof body?.paymentMethod === 'string' && body.paymentMethod.trim()
        ? body.paymentMethod.trim()
        : '';
    const addressSnapshot =
      body?.address && typeof body.address === 'object' ? body.address : null;
    const shipping =
      typeof body?.shipping === 'number' && Number.isFinite(body.shipping) && body.shipping >= 0
        ? Math.floor(body.shipping)
        : DEFAULT_SHIPPING;
    const paymentFee =
      typeof body?.paymentFee === 'number' && Number.isFinite(body.paymentFee) && body.paymentFee >= 0
        ? Math.floor(body.paymentFee)
        : 0;

    if (!paymentMethod) {
      return NextResponse.json(
        { success: false, message: 'Field paymentMethod wajib diisi.' },
        { status: 400 }
      );
    }

    if (!addressSnapshot) {
      return NextResponse.json(
        { success: false, message: 'Field address wajib diisi.' },
        { status: 400 }
      );
    }

    const cart = await getCartSummary(auth.supabase, auth.user.id);
    const selectedItems = cart.items.filter((item) => item.selected);

    if (selectedItems.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Tidak ada item yang dipilih untuk checkout.' },
        { status: 400 }
      );
    }

    // Validate latest product status & stock
    for (const item of selectedItems) {
      if (item.product.status !== 'active') {
        return NextResponse.json(
          { success: false, message: `Produk "${item.product.name}" sudah tidak aktif.` },
          { status: 400 }
        );
      }
      if (item.product.stock < item.qty) {
        return NextResponse.json(
          {
            success: false,
            message: `Stok "${item.product.name}" tidak mencukupi (tersisa ${item.product.stock}, diminta ${item.qty}).`,
          },
          { status: 400 }
        );
      }
    }

    const subtotal = selectedItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    const total = subtotal + shipping + paymentFee;
    const orderNumber = generateOrderNumber();

    // 1. Insert order
    const { data: order, error: orderError } = await auth.supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: auth.user.id,
        payment_method: paymentMethod,
        subtotal,
        shipping,
        payment_fee: paymentFee,
        total,
        address_snapshot: addressSnapshot,
        status: 'pending_payment',
      })
      .select('*')
      .single();

    if (orderError) throw new Error(orderError.message);

    // 2. Insert order_items
    const orderItemsPayload = selectedItems.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      brand: item.product.brand,
      name: item.product.name,
      shade: item.shade || null,
      price: item.product.price,
      qty: item.qty,
      image: item.product.image,
    }));

    const { data: insertedItems, error: itemsError } = await auth.supabase
      .from('order_items')
      .insert(orderItemsPayload)
      .select('*');

    if (itemsError) throw new Error(itemsError.message);

    // 3. Insert initial order_status_history
    const { error: historyError } = await auth.supabase.from('order_status_history').insert({
      order_id: order.id,
      status: 'pending_payment',
      changed_by: auth.user.id,
      note: 'Order created via checkout.',
    });

    if (historyError) throw new Error(historyError.message);

    // 4. Insert initial payment row
    const { data: payment, error: paymentError } = await auth.supabase
      .from('payments')
      .insert({
        order_id: order.id,
        method: paymentMethod,
        amount: total,
        status: 'pending',
      })
      .select('*')
      .single();

    if (paymentError) throw new Error(paymentError.message);

    // 5. Decrement product stock atomically via RPC
    for (const item of selectedItems) {
      const { error: stockError } = await auth.supabase.rpc('decrement_product_stock', {
        p_product_id: item.product_id,
        p_qty: item.qty,
      });

      if (stockError) {
        if (stockError.message.includes('INSUFFICIENT_STOCK')) {
          return NextResponse.json(
            {
              success: false,
              message: `Stok "${item.product.name}" tidak mencukupi atau produk sedang tidak aktif.`,
            },
            { status: 409 }
          );
        }
        throw new Error(stockError.message);
      }
    }

    // 6. Remove checked-out items from cart_items
    const selectedIds = selectedItems.map((item) => item.id);
    const { error: clearError } = await auth.supabase
      .from('cart_items')
      .delete()
      .in('id', selectedIds);

    if (clearError) throw new Error(clearError.message);

    await auth.supabase
      .from('carts')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', cart.cart_id);

    return NextResponse.json(
      {
        success: true,
        data: {
          ...order,
          items: insertedItems ?? [],
          payment,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memproses checkout.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
