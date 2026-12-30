-- ============================================================================
-- BE 3 Migration 020: D3 Data Skin Profile & Quiz + RLS
-- Proses DFD : 3.0 Kelola Skin Profile & Quiz
-- Dependensi : Jalankan SETELAH 001_be1_profiles_and_addresses.sql
--              (membutuhkan public.profiles, public.set_updated_at(), public.is_admin())
-- ============================================================================

-- 1. skin_profiles (D3) — Profil kecantikan & kulit milik Customer
--    Selaras dengan BeautyProfileData di FE (context/StoreContext.tsx)
CREATE TABLE IF NOT EXISTS public.skin_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skin_type text,
  concerns text[] NOT NULL DEFAULT '{}',
  sensitivity text NOT NULL DEFAULT '',
  ingredient_preferences text[] NOT NULL DEFAULT '{}',
  environment text NOT NULL DEFAULT '',
  feeling text NOT NULL DEFAULT '',
  tone text,
  undertone text,
  has_completed_skin_type_quiz boolean NOT NULL DEFAULT false,
  has_completed_shade_quiz boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS skin_profiles_set_updated_at ON public.skin_profiles;
CREATE TRIGGER skin_profiles_set_updated_at
  BEFORE UPDATE ON public.skin_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. quiz_questions (D3) — Master pertanyaan Beauty Quiz
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_type text NOT NULL CHECK (quiz_type IN ('skin-type', 'shades', 'shades-and-skin-type')),
  step_order integer NOT NULL,
  question_key text NOT NULL,
  question_text text NOT NULL,
  allow_multiple boolean NOT NULL DEFAULT false,
  UNIQUE (quiz_type, question_key)
);

CREATE INDEX IF NOT EXISTS idx_quiz_questions_type_order
  ON public.quiz_questions (quiz_type, step_order);

-- 3. quiz_options (D3) — Pilihan jawaban untuk tiap pertanyaan quiz
CREATE TABLE IF NOT EXISTS public.quiz_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.quiz_questions(id) ON DELETE CASCADE,
  label text NOT NULL,
  value text NOT NULL,
  tags jsonb NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (question_id, value)
);

CREATE INDEX IF NOT EXISTS idx_quiz_options_question_id
  ON public.quiz_options (question_id);

-- 4. quiz_sessions (D3) — Riwayat sesi pengerjaan quiz
--    user_id boleh NULL agar Guest tetap bisa mencoba quiz
CREATE TABLE IF NOT EXISTS public.quiz_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  quiz_type text NOT NULL CHECK (quiz_type IN ('skin-type', 'shades', 'shades-and-skin-type')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_sessions_user_created
  ON public.quiz_sessions (user_id, created_at DESC);

-- 5. quiz_answers (D3) — Jawaban detail tiap pertanyaan dalam 1 sesi quiz
CREATE TABLE IF NOT EXISTS public.quiz_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.quiz_sessions(id) ON DELETE CASCADE,
  question_key text NOT NULL,
  answer_values text[] NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quiz_answers_session_id
  ON public.quiz_answers (session_id);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.skin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers ENABLE ROW LEVEL SECURITY;

-- skin_profiles: hanya pemilik profil (selaras pola addresses milik BE 1)
DROP POLICY IF EXISTS skin_profiles_select_own ON public.skin_profiles;
CREATE POLICY skin_profiles_select_own
  ON public.skin_profiles FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS skin_profiles_insert_own ON public.skin_profiles;
CREATE POLICY skin_profiles_insert_own
  ON public.skin_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS skin_profiles_update_own ON public.skin_profiles;
CREATE POLICY skin_profiles_update_own
  ON public.skin_profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS skin_profiles_delete_own ON public.skin_profiles;
CREATE POLICY skin_profiles_delete_own
  ON public.skin_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- quiz_questions & quiz_options: baca publik (Guest & Customer), tulis khusus admin
DROP POLICY IF EXISTS quiz_questions_select_public ON public.quiz_questions;
CREATE POLICY quiz_questions_select_public
  ON public.quiz_questions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS quiz_questions_admin_all ON public.quiz_questions;
CREATE POLICY quiz_questions_admin_all
  ON public.quiz_questions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS quiz_options_select_public ON public.quiz_options;
CREATE POLICY quiz_options_select_public
  ON public.quiz_options FOR SELECT
  USING (true);

DROP POLICY IF EXISTS quiz_options_admin_all ON public.quiz_options;
CREATE POLICY quiz_options_admin_all
  ON public.quiz_options FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- quiz_sessions: pemilik baca/hapus miliknya; insert mendukung Guest (user_id IS NULL)
DROP POLICY IF EXISTS quiz_sessions_select_own ON public.quiz_sessions;
CREATE POLICY quiz_sessions_select_own
  ON public.quiz_sessions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS quiz_sessions_insert_own_or_guest ON public.quiz_sessions;
CREATE POLICY quiz_sessions_insert_own_or_guest
  ON public.quiz_sessions FOR INSERT
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS quiz_sessions_delete_own ON public.quiz_sessions;
CREATE POLICY quiz_sessions_delete_own
  ON public.quiz_sessions FOR DELETE
  USING (auth.uid() = user_id);

-- quiz_answers: mengikuti kepemilikan quiz_sessions
DROP POLICY IF EXISTS quiz_answers_select_own ON public.quiz_answers;
CREATE POLICY quiz_answers_select_own
  ON public.quiz_answers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.quiz_sessions s
      WHERE s.id = session_id AND s.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS quiz_answers_insert_own_or_guest ON public.quiz_answers;
CREATE POLICY quiz_answers_insert_own_or_guest
  ON public.quiz_answers FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quiz_sessions s
      WHERE s.id = session_id AND (s.user_id IS NULL OR s.user_id = auth.uid())
    )
  );
