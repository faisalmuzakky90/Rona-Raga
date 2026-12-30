import type { SupabaseClient } from '@supabase/supabase-js';

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export const NEXT_ORDER_STATUS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const ORDER_SELECT = `
  *,
  order_items (*),
  order_status_history (*),
  payments (*),
  shipments (*)
`;

function pickOne<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

export function formatOrder(row: any) {
  const placedDate = row.created_at ? new Date(row.created_at) : null;
  const placedAt =
    placedDate && !Number.isNaN(placedDate.getTime())
      ? placedDate.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : '';

  const items = Array.isArray(row.order_items)
    ? row.order_items.map((item: any) => ({
        id: item.product_id,
        brand: item.brand,
        name: item.name,
        shade: item.shade || undefined,
        price: item.price,
        qty: item.qty,
        selected: true,
        image: item.image,
      }))
    : [];

  const statusHistory = Array.isArray(row.order_status_history)
    ? [...row.order_status_history]
        .sort((a: any, b: any) =>
          String(a.created_at || '').localeCompare(String(b.created_at || ''))
        )
        .map((h: any) => ({
          status: h.status as OrderStatus,
          at: h.created_at,
          by: h.changed_by || 'system',
          note: h.note || undefined,
        }))
    : [];

  const payment = pickOne<any>(row.payments);
  const shipment = pickOne<any>(row.shipments);

  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    placedAt,
    paymentMethod: row.payment_method,
    items,
    subtotal: row.subtotal,
    shipping: row.shipping,
    paymentFee: row.payment_fee ?? 0,
    total: row.total,
    address: row.address_snapshot,
    status: row.status as OrderStatus,
    statusHistory,
    trackingNumber: shipment?.tracking_number || undefined,
    courier: shipment?.courier || undefined,
    payment: payment
      ? {
          id: payment.id,
          method: payment.method,
          amount: payment.amount,
          proofUrl: payment.proof_url || undefined,
          status: payment.status,
          verifiedAt: payment.verified_at || undefined,
        }
      : null,
    updatedAt: row.updated_at,
  };
}

export async function fetchOrderByNumber(
  supabase: SupabaseClient,
  orderNumber: string,
  userId?: string
) {
  let query = supabase
    .from('orders')
    .select(ORDER_SELECT)
    .eq('order_number', orderNumber);

  if (userId) {
    query = query.eq('user_id', userId);
  }

  return query.maybeSingle();
}
