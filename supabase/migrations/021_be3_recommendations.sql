-- ============================================================================
-- BE 3 Migration 021: D3/D4 Recommendations & Shade Histories + RLS
-- Proses DFD : 4.0 Rekomendasi Skincare, 5.0 Rekomendasi Makeup & Shade
-- Dependensi : Jalankan SETELAH 001_be1_profiles_and_addresses.sql
--              dan 020_be3_quiz.sql
-- ============================================================================

-- 1. recommendations (D3/D4) — Hasil rekomendasi skincare/makeup dari quiz
--    Format selaras dengan response FE (skinType, analysis, recommendations[], tips[])
CREATE TABLE IF NOT EXISTS public.recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES public.quiz_sessions(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  quiz_type text NOT NULL CHECK (quiz_type IN ('skin-type', 'shades', 'shades-and-skin-type')),
  skin_type text,
  analysis text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  tips text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recommendations_user_created
  ON public.recommendations (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_recommendations_session_id
  ON public.recommendations (session_id);

-- 2. shade_histories (D4) — Riwayat pencarian & simpan shade makeup milik Customer
CREATE TABLE IF NOT EXISTS public.shade_histories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tone text NOT NULL,
  undertone text NOT NULL,
  reference_shade text,
  recommended_shades jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shade_histories_user_created
  ON public.shade_histories (user_id, created_at DESC);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shade_histories ENABLE ROW LEVEL SECURITY;

-- recommendations: hanya pemilik (atau admin) yang boleh baca/hapus; insert dukung Guest
DROP POLICY IF EXISTS recommendations_select_own ON public.recommendations;
CREATE POLICY recommendations_select_own
  ON public.recommendations FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS recommendations_insert_own_or_guest ON public.recommendations;
CREATE POLICY recommendations_insert_own_or_guest
  ON public.recommendations FOR INSERT
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS recommendations_delete_own ON public.recommendations;
CREATE POLICY recommendations_delete_own
  ON public.recommendations FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- shade_histories: strictly owned by user (khusus Customer login)
DROP POLICY IF EXISTS shade_histories_select_own ON public.shade_histories;
CREATE POLICY shade_histories_select_own
  ON public.shade_histories FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS shade_histories_insert_own ON public.shade_histories;
CREATE POLICY shade_histories_insert_own
  ON public.shade_histories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS shade_histories_delete_own ON public.shade_histories;
CREATE POLICY shade_histories_delete_own
  ON public.shade_histories FOR DELETE
  USING (auth.uid() = user_id);
