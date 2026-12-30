import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { isUuid } from '@/lib/quiz/helpers';

// GET /api/quiz/results/[id] — Ambil 1 hasil rekomendasi berdasarkan recommendation.id atau session_id
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  if (!id || !isUuid(id)) {
    return NextResponse.json(
      { success: false, message: 'ID hasil quiz tidak valid (harus UUID).' },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from('recommendations')
    .select('id, session_id, quiz_type, skin_type, analysis, items, tips, created_at')
    .eq('user_id', auth.user.id)
    .or(`id.eq.${id},session_id.eq.${id}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { success: false, message: `Gagal mengambil hasil quiz: ${error.message}` },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { success: false, message: 'Hasil rekomendasi tidak ditemukan.' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      id: data.id,
      sessionId: data.session_id,
      quizType: data.quiz_type,
      skinType: data.skin_type,
      analysis: data.analysis,
      recommendations: data.items,
      tips: data.tips,
      createdAt: data.created_at,
    },
  });
}
