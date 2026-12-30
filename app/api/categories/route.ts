import { NextResponse } from 'next/server';
import { listCategories } from '@/lib/products-db/catalog';

export async function GET() {
  try {
    const categories = await listCategories();
    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengambil daftar kategori.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
