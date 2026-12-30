import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isValidQuizType } from '@/lib/quiz/helpers';

// GET /api/quiz/questions?type=skin-type|shades|shades-and-skin-type
// Publik: boleh diakses Guest maupun Customer
export async function GET(req: NextRequest) {
  const typeParam = req.nextUrl.searchParams.get('type') || 'skin-type';

  if (!isValidQuizType(typeParam)) {
    return NextResponse.json(
      {
        success: false,
        message: "Parameter 'type' tidak valid. Gunakan: skin-type, shades, atau shades-and-skin-type.",
      },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('quiz_questions')
    .select(
      `
      id,
      quiz_type,
      step_order,
      question_key,
      question_text,
      allow_multiple,
      quiz_options (
        id,
        label,
        value,
        tags
      )
    `
    )
    .eq('quiz_type', typeParam)
    .order('step_order', { ascending: true });

  if (error) {
    return NextResponse.json(
      { success: false, message: `Gagal mengambil pertanyaan quiz: ${error.message}` },
      { status: 500 }
    );
  }

  const questions = (data || []).map(q => ({
    id: q.id,
    quizType: q.quiz_type,
    stepOrder: q.step_order,
    questionKey: q.question_key,
    questionText: q.question_text,
    allowMultiple: q.allow_multiple,
    options: q.quiz_options || [],
  }));

  return NextResponse.json({
    success: true,
    data: {
      quizType: typeParam,
      questions,
    },
  });
}
