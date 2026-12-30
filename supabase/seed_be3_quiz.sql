-- ============================================================================
-- BE 3 Seed: Master Pertanyaan & Pilihan Jawaban Beauty Quiz (D3)
-- Selaras 100% dengan opsi di app/quiz/page.tsx
-- Aman dijalankan berulang kali (idempotent via ON CONFLICT)
-- Dependensi : Jalankan SETELAH 020_be3_quiz.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Insert quiz_questions untuk 3 tipe quiz
-- ----------------------------------------------------------------------------
INSERT INTO public.quiz_questions (quiz_type, step_order, question_key, question_text, allow_multiple)
VALUES
  -- Tipe: skin-type (4 pertanyaan)
  ('skin-type', 1, 'concerns', 'Which skin concerns would you most like to address?', true),
  ('skin-type', 2, 'reaction', 'How does your skin react to new skincare products?', false),
  ('skin-type', 3, 'environment', 'Where do you spend most of your time during the day?', false),
  ('skin-type', 4, 'feeling', 'How does your skin feel by midday without any products?', false),

  -- Tipe: shades (2 pertanyaan)
  ('shades', 1, 'tone', 'What is your skin tone?', false),
  ('shades', 2, 'undertone', 'What is your skin''s undertone?', false),

  -- Tipe: shades-and-skin-type (6 pertanyaan)
  ('shades-and-skin-type', 1, 'concerns', 'Which skin concerns would you most like to address?', true),
  ('shades-and-skin-type', 2, 'reaction', 'How does your skin react to new skincare products?', false),
  ('shades-and-skin-type', 3, 'environment', 'Where do you spend most of your time during the day?', false),
  ('shades-and-skin-type', 4, 'feeling', 'How does your skin feel by midday without any products?', false),
  ('shades-and-skin-type', 5, 'tone', 'What is your skin tone?', false),
  ('shades-and-skin-type', 6, 'undertone', 'What is your skin''s undertone?', false)
ON CONFLICT (quiz_type, question_key) DO UPDATE SET
  step_order = EXCLUDED.step_order,
  question_text = EXCLUDED.question_text,
  allow_multiple = EXCLUDED.allow_multiple;

-- ----------------------------------------------------------------------------
-- 2. Insert quiz_options (otomatis mengisi untuk setiap quiz_type yang cocok)
-- ----------------------------------------------------------------------------

-- Opsi: concerns
INSERT INTO public.quiz_options (question_id, label, value, tags)
SELECT q.id, opt.label, opt.value, opt.tags::jsonb
FROM public.quiz_questions q
CROSS JOIN (
  VALUES
    ('Acne', 'Acne', '{"concerns":["Acne"]}'),
    ('Dullness', 'Dullness', '{"concerns":["Dullness"]}'),
    ('Acne marks / dark spots', 'Acne marks / dark spots', '{"concerns":["Dark spots"]}'),
    ('Large pores', 'Large pores', '{"concerns":["Pores"]}'),
    ('Fine lines', 'Fine lines', '{"concerns":["Fine lines"]}'),
    ('Redness', 'Redness', '{"concerns":["Redness"]}')
) AS opt(label, value, tags)
WHERE q.question_key = 'concerns'
ON CONFLICT (question_id, value) DO UPDATE SET
  label = EXCLUDED.label,
  tags = EXCLUDED.tags;

-- Opsi: reaction
INSERT INTO public.quiz_options (question_id, label, value, tags)
SELECT q.id, opt.label, opt.value, opt.tags::jsonb
FROM public.quiz_questions q
CROSS JOIN (
  VALUES
    ('Easily reactive (redness, stinging, breakouts)', 'Easily reactive (redness, stinging, breakouts)', '{"sensitive":true,"skin_types":["Sensitive"]}'),
    ('Mostly non-reactive / tolerant', 'Mostly non-reactive / tolerant', '{"sensitive":false}'),
    ('Only when in extreme conditions (dry air, intense sun)', 'Only when in extreme conditions (dry air, intense sun)', '{"sensitive":true}'),
    ('Not sure', 'Not sure', '{"sensitive":true}')
) AS opt(label, value, tags)
WHERE q.question_key = 'reaction'
ON CONFLICT (question_id, value) DO UPDATE SET
  label = EXCLUDED.label,
  tags = EXCLUDED.tags;

-- Opsi: environment
INSERT INTO public.quiz_options (question_id, label, value, tags)
SELECT q.id, opt.label, opt.value, opt.tags::jsonb
FROM public.quiz_questions q
CROSS JOIN (
  VALUES
    ('Mostly in air-conditioned spaces', 'Mostly in air-conditioned spaces', '{"hydration_boost":true}'),
    ('Mostly outdoors / in the sun', 'Mostly outdoors / in the sun', '{"uv_focus":true}'),
    ('Mix of both', 'Mix of both', '{"balanced_care":true}')
) AS opt(label, value, tags)
WHERE q.question_key = 'environment'
ON CONFLICT (question_id, value) DO UPDATE SET
  label = EXCLUDED.label,
  tags = EXCLUDED.tags;

-- Opsi: feeling
INSERT INTO public.quiz_options (question_id, label, value, tags)
SELECT q.id, opt.label, opt.value, opt.tags::jsonb
FROM public.quiz_questions q
CROSS JOIN (
  VALUES
    ('Very oily, especially in the T-zone', 'Very oily, especially in the T-zone', '{"skin_type":"Oily"}'),
    ('Tight and uncomfortable without moisturizer', 'Tight and uncomfortable without moisturizer', '{"skin_type":"Dry"}'),
    ('Generally comfortable, neither too oily nor too dry', 'Generally comfortable, neither too oily nor too dry', '{"skin_type":"Normal"}'),
    ('Oily in some areas, dry in others', 'Oily in some areas, dry in others', '{"skin_type":"Combination"}')
) AS opt(label, value, tags)
WHERE q.question_key = 'feeling'
ON CONFLICT (question_id, value) DO UPDATE SET
  label = EXCLUDED.label,
  tags = EXCLUDED.tags;

-- Opsi: tone
INSERT INTO public.quiz_options (question_id, label, value, tags)
SELECT q.id, opt.label, opt.value, opt.tags::jsonb
FROM public.quiz_questions q
CROSS JOIN (
  VALUES
    ('Fair (very light)', 'Fair (very light)', '{"tone":"Fair"}'),
    ('Light (light)', 'Light (light)', '{"tone":"Light"}'),
    ('Medium (medium/tan)', 'Medium (medium/tan)', '{"tone":"Medium"}'),
    ('Tan (tanned/brownish)', 'Tan (tanned/brownish)', '{"tone":"Tan"}'),
    ('Deep / Rich (dark/deeply tanned)', 'Deep / Rich (dark/deeply tanned)', '{"tone":"Deep"}')
) AS opt(label, value, tags)
WHERE q.question_key = 'tone'
ON CONFLICT (question_id, value) DO UPDATE SET
  label = EXCLUDED.label,
  tags = EXCLUDED.tags;

-- Opsi: undertone
INSERT INTO public.quiz_options (question_id, label, value, tags)
SELECT q.id, opt.label, opt.value, opt.tags::jsonb
FROM public.quiz_questions q
CROSS JOIN (
  VALUES
    ('Warm (tends toward warm/yellowish or golden tones)', 'Warm (tends toward warm/yellowish or golden tones)', '{"undertone":"Warm"}'),
    ('Neutral (balanced/somewhere between warm and cool)', 'Neutral (balanced/somewhere between warm and cool)', '{"undertone":"Neutral"}'),
    ('Cool (tends toward cool/reddish or bluish tones)', 'Cool (tends toward cool/reddish or bluish tones)', '{"undertone":"Cool"}')
) AS opt(label, value, tags)
WHERE q.question_key = 'undertone'
ON CONFLICT (question_id, value) DO UPDATE SET
  label = EXCLUDED.label,
  tags = EXCLUDED.tags;
