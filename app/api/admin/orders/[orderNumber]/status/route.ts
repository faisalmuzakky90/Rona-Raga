import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import { jsonError, jsonOk } from '@/lib/auth/format';
import {
  fetchOrderByNumber,
  formatOrder,
  NEXT_ORDER_STATUS,
  type OrderStatus,
} from '@/lib/orders/format';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { orderNumber } = await context.params;
  const decodedOrderNumber = decodeURIComponent(orderNumber);

  try {
    const body = await req.json();
    const nextStatus = String(body.status ?? '') as OrderStatus;
    const courier = typeof body.courier === 'string' ? body.courier.trim() : '';
    const trackingNumber =
      typeof body.trackingNumber === 'string' ? body.trackingNumber.trim() : '';
    const note = typeof body.note === 'string' ? body.note.trim() : '';

    if (!(nextStatus in NEXT_ORDER_STATUS)) {
      return jsonError('Status pesanan tidak valid.', 400);
    }

    const { data: existing, error: fetchError } = await fetchOrderByNumber(
      auth.supabase,
      decodedOrderNumber
    );

    if (fetchError) {
      return jsonError(fetchError.message, 500);
    }
    if (!existing) {
      return jsonError('Pesanan tidak ditemukan.', 404);
    }

    const currentStatus = existing.status as OrderStatus;
    const allowedNext = NEXT_ORDER_STATUS[currentStatus] || [];

    if (!allowedNext.includes(nextStatus)) {
      return jsonError(
        `Status tidak bisa diubah dari "${currentStatus}" ke "${nextStatus}".`,
        400
      );
    }

    const nowIso = new Date().toISOString();

    const { error: updateError } = await auth.supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', existing.id);

    if (updateError) {
      return jsonError(updateError.message, 400);
    }

    const { error: historyError } = await auth.supabase
      .from('order_status_history')
      .insert({
        order_id: existing.id,
        status: nextStatus,
        changed_by: 'admin',
        note: note || null,
      });

    if (historyError) {
      return jsonError(historyError.message, 400);
    }

    if (nextStatus === 'paid') {
      const { error: payError } = await auth.supabase.from('payments').upsert(
        {
          order_id: existing.id,
          method: existing.payment_method,
          amount: existing.total,
          status: 'verified',
          verified_by: auth.user.id,
          verified_at: nowIso,
        },
        { onConflict: 'order_id' }
      );
      if (payError) {
        return jsonError(payError.message, 400);
      }
    }

    if (nextStatus === 'shipped') {
      const { error: shipError } = await auth.supabase.from('shipments').upsert(
        {
          order_id: existing.id,
          courier: courier || null,
          tracking_number: trackingNumber || null,
          status: 'shipped',
          shipped_at: nowIso,
        },
        { onConflict: 'order_id' }
      );
      if (shipError) {
        return jsonError(shipError.message, 400);
      }
    }

    if (nextStatus === 'delivered') {
      await auth.supabase
        .from('shipments')
        .update({ status: 'delivered', delivered_at: nowIso })
        .eq('order_id', existing.id);
    }

    const { data: updated } = await fetchOrderByNumber(
      auth.supabase,
      decodedOrderNumber
    );

    return jsonOk({ order: formatOrder(updated ?? existing) });
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}
