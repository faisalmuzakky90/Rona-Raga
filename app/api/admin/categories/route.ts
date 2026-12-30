import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/session';
import { createCategoryAdmin, handleAdminCatalogError } from '@/lib/products-db/admin';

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

    const category = await createCategoryAdmin(
      auth.supabase,
      body as Record<string, unknown>
    );
    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (err) {
    return handleAdminCatalogError(err, 'Gagal menambahkan kategori.');
  }
}
