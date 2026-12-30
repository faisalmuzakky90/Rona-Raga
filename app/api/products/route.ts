import { NextRequest, NextResponse } from 'next/server';
import { listProducts } from '@/lib/products-db/catalog';

function parseNumber(value: string | null): number | undefined {
  if (!value) return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;

    const products = await listProducts({
      category: sp.get('category') ?? undefined,
      subCategory: sp.get('subCategory') ?? undefined,
      group: sp.get('group') ?? undefined,
      brand: sp.get('brand') ?? undefined,
      q: sp.get('q') ?? undefined,
      maxPrice: parseNumber(sp.get('maxPrice')),
      minRating: parseNumber(sp.get('minRating')),
      sort: sp.get('sort') ?? undefined,
      limit: parseNumber(sp.get('limit')),
    });

    return NextResponse.json({
      success: true,
      data: products,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengambil daftar produk.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
