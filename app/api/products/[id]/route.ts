import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '@/lib/products-db/catalog';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Produk tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengambil detail produk.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
