import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import {
  deleteAttributesAdmin,
  handleAdminCatalogError,
  upsertAttributesAdmin,
} from '@/lib/products-db/admin';

export async function PUT(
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

    const attributes = await upsertAttributesAdmin(
      auth.supabase,
      id,
      body as Record<string, unknown>
    );
    return NextResponse.json({ success: true, data: attributes });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal menyimpan atribut produk.');
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PUT(req, context);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const deleted = await deleteAttributesAdmin(auth.supabase, id);
    return NextResponse.json({ success: true, data: deleted });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal menghapus atribut produk.');
  }
}
