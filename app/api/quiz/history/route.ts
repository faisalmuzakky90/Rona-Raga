import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';

// GET /api/quiz/history — Riwayat quiz & rekomendasi milik Customer yang login
export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('recommendations')
    .select('id, session_id, quiz_type, skin_type, analysis, items, tips, created_at')
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { success: false, message: `Gagal mengambil riwayat quiz: ${error.message}` },
      { status: 500 }
    );
  }

  const history = (data || []).map(row => ({
    id: row.id,
    sessionId: row.session_id,
    quizType: row.quiz_type,
    skinType: row.skin_type,
    analysis: row.analysis,
    recommendations: row.items,
    tips: row.tips,
    createdAt: row.created_at,
  }));

  return NextResponse.json({
    success: true,
    data: history,
  });
}
