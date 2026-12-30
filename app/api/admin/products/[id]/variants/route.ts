import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import { createVariantAdmin, handleAdminCatalogError } from '@/lib/products-db/admin';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Body JSON tidak valid.' },
        { status: 400 }
      );
    }

    const variant = await createVariantAdmin(
      auth.supabase,
      id,
      body as Record<string, unknown>
    );
    return NextResponse.json({ success: true, data: variant }, { status: 201 });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal menambahkan varian produk.');
  }
}
