import { NextResponse } from 'next/server';
import { listBrands } from '@/lib/products-db/catalog';

export async function GET() {
  try {
    const brands = await listBrands();
    return NextResponse.json({
      success: true,
      data: brands,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengambil daftar brand.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
