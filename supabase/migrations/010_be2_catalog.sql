CREATE TABLE IF NOT EXISTS public.brands (
  id text PRIMARY KEY,
  name text UNIQUE NOT NULL,
  logo_url text
);

CREATE TABLE IF NOT EXISTS public.categories (
  id text PRIMARY KEY,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('skincare', 'makeup')),
  parent_group text NOT NULL
);

CREATE TABLE IF NOT EXISTS public.products (
  id text PRIMARY KEY,
  brand_id text REFERENCES public.brands(id) ON DELETE SET NULL,
  brand text NOT NULL,
  name text NOT NULL,
  short_name text NOT NULL,
  category text NOT NULL CHECK (category IN ('skincare', 'makeup')),
  sub_category text NOT NULL,
  price integer NOT NULL CHECK (price >= 0),
  original_price integer,
  discount text,
  volume text NOT NULL,
  sizes jsonb NOT NULL DEFAULT '[]'::jsonb,
  rating numeric(2,1) NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  recommend_count integer NOT NULL DEFAULT 0,
  image text NOT NULL,
  shade text,
  description text,
  benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
  how_to_use jsonb NOT NULL DEFAULT '[]'::jsonb,
  ingredients text,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  label text,
  shade text,
  tone text,
  undertone text,
  price integer NOT NULL CHECK (price >= 0),
  original_price integer,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

CREATE TABLE IF NOT EXISTS public.product_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text UNIQUE NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  skin_types text[] NOT NULL DEFAULT '{}'::text[],
  concerns text[] NOT NULL DEFAULT '{}'::text[],
  sensitivity_safe boolean NOT NULL DEFAULT true,
  key_ingredients text[] NOT NULL DEFAULT '{}'::text[],
  fragrance_free boolean NOT NULL DEFAULT false,
  skin_tones text[] NOT NULL DEFAULT '{}'::text[],
  undertones text[] NOT NULL DEFAULT '{}'::text[],
  finish text,
  coverage text
);

CREATE INDEX IF NOT EXISTS idx_products_category_status ON public.products (category, status);
CREATE INDEX IF NOT EXISTS idx_products_brand_id ON public.products (brand_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants (product_id);
