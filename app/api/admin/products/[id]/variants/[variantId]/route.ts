import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  deleteVariantAdmin,
  handleAdminCatalogError,
  updateVariantAdmin,
} from '@/lib/products-db/admin';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; variantId: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { id, variantId } = await context.params;
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Body JSON tidak valid.' },
        { status: 400 }
      );
    }

    const variant = await updateVariantAdmin(
      auth.supabase,
      id,
      variantId,
      body as Record<string, unknown>
    );
    return NextResponse.json({ success: true, data: variant });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal memperbarui varian produk.');
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; variantId: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { id, variantId } = await context.params;
    const deleted = await deleteVariantAdmin(auth.supabase, id, variantId);
    return NextResponse.json({ success: true, data: deleted });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal menghapus varian produk.');
  }
}
