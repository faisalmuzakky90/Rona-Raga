import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/session';

export interface ProductReviewItem {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer_name: string;
}

interface ReviewRow {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  profiles?: { name?: string | null; username?: string | null } | { name?: string | null; username?: string | null }[] | null;
}

function mapReviewRow(row: ReviewRow, fallbackName?: string): ProductReviewItem {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  const name =
    (profile?.name && profile.name.trim()) ||
    (profile?.username && profile.username.trim()) ||
    fallbackName ||
    'Pelanggan Rona Raga';

  return {
    id: row.id,
    product_id: row.product_id,
    user_id: row.user_id,
    rating: row.rating,
    comment: row.comment,
    created_at: row.created_at,
    reviewer_name: name,
  };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const productId = id?.trim();

    if (!productId) {
      return NextResponse.json(
        { success: false, message: 'ID produk tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('product_reviews')
      .select('id, product_id, user_id, rating, comment, created_at, profiles(name, username)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message || 'Gagal mengambil ulasan produk.' },
        { status: 500 }
      );
    }

    const reviews = ((data as ReviewRow[] | null) ?? []).map((row) => mapReviewRow(row));

    return NextResponse.json({
      success: true,
      data: reviews,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengambil ulasan produk.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const productId = id?.trim();

    if (!productId) {
      return NextResponse.json(
        { success: false, message: 'ID produk tidak valid.' },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Payload ulasan tidak valid.' },
        { status: 400 }
      );
    }

    const rating = Number(body.rating);
    const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: 'Rating harus berupa angka bulat antara 1 sampai 5.' },
        { status: 400 }
      );
    }

    if (!comment) {
      return NextResponse.json(
        { success: false, message: 'Komentar ulasan wajib diisi.' },
        { status: 400 }
      );
    }

    if (comment.length > 2000) {
      return NextResponse.json(
        { success: false, message: 'Komentar maksimal 2000 karakter.' },
        { status: 400 }
      );
    }

    const { data: product, error: productError } = await auth.supabase
      .from('products')
      .select('id')
      .eq('id', productId)
      .maybeSingle();

    if (productError) {
      return NextResponse.json(
        { success: false, message: productError.message || 'Gagal memvalidasi produk.' },
        { status: 500 }
      );
    }

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Produk tidak ditemukan.' },
        { status: 404 }
      );
    }

    const { data: inserted, error: insertError } = await auth.supabase
      .from('product_reviews')
      .insert({
        product_id: productId,
        user_id: auth.user.id,
        rating,
        comment,
      })
      .select('id, product_id, user_id, rating, comment, created_at, profiles(name, username)')
      .single();

    if (insertError) {
      return NextResponse.json(
        { success: false, message: insertError.message || 'Gagal menyimpan ulasan.' },
        { status: 500 }
      );
    }

    const fallbackName =
      (auth.user.user_metadata?.full_name as string | undefined) ||
      (auth.user.user_metadata?.name as string | undefined) ||
      auth.user.email?.split('@')[0];

    return NextResponse.json(
      {
        success: true,
        data: mapReviewRow(inserted as ReviewRow, fallbackName),
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengirim ulasan.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
