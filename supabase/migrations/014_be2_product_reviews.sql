-- =============================================================================
-- BE 2 Migration 014: Product Reviews Table, Indexes, Grants & RLS Policies
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL CHECK (char_length(trim(comment)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id_created_at
  ON public.product_reviews (product_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_product_reviews_user_id
  ON public.product_reviews (user_id);

-- Enable Row Level Security
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

-- Grants
GRANT SELECT ON public.product_reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_reviews TO authenticated;

-- Public read access for product reviews
DROP POLICY IF EXISTS product_reviews_public_select ON public.product_reviews;
CREATE POLICY product_reviews_public_select
  ON public.product_reviews
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Authenticated users can create reviews only as themselves
DROP POLICY IF EXISTS product_reviews_insert_own ON public.product_reviews;
CREATE POLICY product_reviews_insert_own
  ON public.product_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update only their own reviews
DROP POLICY IF EXISTS product_reviews_update_own ON public.product_reviews;
CREATE POLICY product_reviews_update_own
  ON public.product_reviews
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own reviews, and admins can moderate any review
DROP POLICY IF EXISTS product_reviews_delete_own ON public.product_reviews;
CREATE POLICY product_reviews_delete_own
  ON public.product_reviews
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());
