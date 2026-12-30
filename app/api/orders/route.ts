import { requireAuth } from '@/lib/auth/session';
import { jsonError, jsonOk } from '@/lib/auth/format';
import { formatOrder, ORDER_SELECT } from '@/lib/orders/format';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('orders')
    .select(ORDER_SELECT)
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return jsonError(error.message, 500);
  }

  const orders = (data ?? []).map(formatOrder);
  return jsonOk({ orders });
}
