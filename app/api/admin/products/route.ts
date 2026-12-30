import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  createProductAdmin,
  handleAdminCatalogError,
  listAllProductsAdmin,
} from '@/lib/products-db/admin';

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const products = await listAllProductsAdmin(auth.supabase);
    return NextResponse.json({ success: true, data: products });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal mengambil daftar produk admin.');
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Body JSON tidak valid.' },
        { status: 400 }
      );
    }

    const product = await createProductAdmin(auth.supabase, body as Record<string, unknown>);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal menambahkan produk.');
  }
}
