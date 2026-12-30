import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { jsonError, jsonOk } from '@/lib/auth/format';
import { fetchOrderByNumber, formatOrder } from '@/lib/orders/format';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { orderNumber } = await context.params;
  const { data, error } = await fetchOrderByNumber(
    auth.supabase,
    decodeURIComponent(orderNumber),
    auth.user.id
  );

  if (error) {
    return jsonError(error.message, 500);
  }
  if (!data) {
    return jsonError('Pesanan tidak ditemukan.', 404);
  }

  return jsonOk({ order: formatOrder(data) });
}
