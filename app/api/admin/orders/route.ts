import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import { jsonError, jsonOk } from '@/lib/auth/format';
import { formatOrder, NEXT_ORDER_STATUS, ORDER_SELECT, type OrderStatus } from '@/lib/orders/format';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const statusParam = req.nextUrl.searchParams.get('status') as OrderStatus | null;

  let query = auth.supabase
    .from('orders')
    .select(ORDER_SELECT)
    .order('updated_at', { ascending: false });

  if (statusParam && statusParam in NEXT_ORDER_STATUS) {
    query = query.eq('status', statusParam);
  }

  const { data, error } = await query;

  if (error) {
    return jsonError(error.message, 500);
  }

  const orders = (data ?? []).map(formatOrder);
  return jsonOk({ orders });
}
