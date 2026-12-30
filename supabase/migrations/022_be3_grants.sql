-- ============================================================================
-- BE 3 Migration 022: Table GRANTs for anon & authenticated
-- Selaras dengan pola 003_be1_grants.sql & 013_be2_catalog_admin_rls.sql.
-- Akses baris tetap dijaga ketat oleh RLS policies di 020 & 021.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- D3: Skin Profile (khusus authenticated / pemilik)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skin_profiles TO authenticated;

-- D3: Master Quiz Questions & Options (baca publik, tulis admin via RLS)
GRANT SELECT ON public.quiz_questions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.quiz_questions TO authenticated;

GRANT SELECT ON public.quiz_options TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.quiz_options TO authenticated;

-- D3: Quiz Sessions & Answers (insert mendukung Guest/anon & Customer; baca/hapus pemilik)
GRANT INSERT ON public.quiz_sessions TO anon, authenticated;
GRANT SELECT, DELETE ON public.quiz_sessions TO authenticated;

GRANT INSERT ON public.quiz_answers TO anon, authenticated;
GRANT SELECT ON public.quiz_answers TO authenticated;

-- D3/D4: Recommendations (insert mendukung Guest/anon & Customer; baca/hapus pemilik/admin)
GRANT INSERT ON public.recommendations TO anon, authenticated;
GRANT SELECT, DELETE ON public.recommendations TO authenticated;

-- D4: Shade Histories (khusus Customer login / pemilik)
GRANT SELECT, INSERT, DELETE ON public.shade_histories TO authenticated;
