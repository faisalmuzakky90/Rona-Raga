-- =============================================================================
-- BE 2 Migration 013: Catalog Admin Grants & RLS Policies
-- Does NOT modify any existing public SELECT policies.
-- =============================================================================

-- 1. Grants for authenticated role (RLS restricts writes to admins only)
GRANT INSERT, UPDATE, DELETE ON public.brands TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_attributes TO authenticated;

-- 2. Admin-only FOR ALL policies using public.is_admin()
DROP POLICY IF EXISTS admin_all_brands ON public.brands;
CREATE POLICY admin_all_brands
  ON public.brands
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS admin_all_categories ON public.categories;
CREATE POLICY admin_all_categories
  ON public.categories
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS admin_all_products ON public.products;
CREATE POLICY admin_all_products
  ON public.products
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS admin_all_product_variants ON public.product_variants;
CREATE POLICY admin_all_product_variants
  ON public.product_variants
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS admin_all_product_attributes ON public.product_attributes;
CREATE POLICY admin_all_product_attributes
  ON public.product_attributes
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
