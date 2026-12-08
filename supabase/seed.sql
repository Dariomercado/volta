-- VOLTA · seed de stock (usado por `supabase db reset` y por el SQL Editor)
-- Semilla de ejemplo (ajustá cantidades a gusto)
insert into public.stock (product_id, size, qty) values
  ('dunk-aqua', 39, 2), ('dunk-aqua', 40, 3), ('dunk-aqua', 41, 1),
  ('dunk-aqua', 42, 4), ('dunk-aqua', 43, 2), ('dunk-aqua', 44, 0), ('dunk-aqua', 45, 1),
  ('dunk-onyx', 39, 0), ('dunk-onyx', 40, 2), ('dunk-onyx', 41, 3),
  ('dunk-onyx', 42, 2), ('dunk-onyx', 43, 1), ('dunk-onyx', 44, 2), ('dunk-onyx', 45, 0),
  ('court-sand', 39, 1), ('court-sand', 40, 0), ('court-sand', 41, 2),
  ('court-sand', 42, 3), ('court-sand', 43, 2), ('court-sand', 44, 1), ('court-sand', 45, 2)
on conflict (product_id, size) do nothing;

