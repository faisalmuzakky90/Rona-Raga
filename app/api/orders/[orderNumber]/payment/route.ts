import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { jsonError, jsonOk } from '@/lib/auth/format';
import { fetchOrderByNumber } from '@/lib/orders/format';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { orderNumber } = await context.params;
  const decodedOrderNumber = decodeURIComponent(orderNumber);

  try {
    const body = await req.json().catch(() => ({}));
    const proofUrl = typeof body.proofUrl === 'string' ? body.proofUrl.trim() : '';

    const { data: order, error: orderError } = await fetchOrderByNumber(
      auth.supabase,
      decodedOrderNumber,
      auth.user.id
    );

    if (orderError) {
      return jsonError(orderError.message, 500);
    }
    if (!order) {
      return jsonError('Pesanan tidak ditemukan.', 404);
    }
    if (order.status !== 'pending_payment') {
      return jsonError('Pembayaran hanya dapat dikirim untuk pesanan yang menunggu pembayaran.', 400);
    }

    const method =
      typeof body.method === 'string' && body.method.trim()
        ? body.method.trim()
        : order.payment_method;

    const { data: payment, error: paymentError } = await auth.supabase
      .from('payments')
      .upsert(
        {
          order_id: order.id,
          method,
          amount: order.total,
          proof_url: proofUrl || null,
          status: 'pending',
        },
        { onConflict: 'order_id' }
      )
      .select('*')
      .single();

    if (paymentError || !payment) {
      return jsonError(paymentError?.message || 'Gagal menyimpan konfirmasi pembayaran.', 400);
    }

    return jsonOk({
      payment: {
        id: payment.id,
        method: payment.method,
        amount: payment.amount,
        proofUrl: payment.proof_url || undefined,
        status: payment.status,
      },
      message: 'Konfirmasi pembayaran berhasil dikirim. Menunggu verifikasi admin.',
    });
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}
