-- FORGE — testes de RLS/integridade de exercises e exercise_images (pgTAP).
-- Executar com: `supabase test db` (requer Docker). NÃO EXECUTADO na Etapa 2.

begin;
select plan(6);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@forge.test'),
  ('22222222-2222-2222-2222-222222222222', 'b@forge.test');

-- Exercício do sistema (inserido fora de RLS, como no seed).
insert into public.exercises (origin, name, muscle_group)
values ('system', 'Supino reto', 'Peito');

-- ---- Usuário A ----
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

-- Cria um exercício pessoal de A.
insert into public.exercises (origin, owner_id, name, muscle_group)
values ('user', '11111111-1111-1111-1111-111111111111', 'Meu agacho', 'Pernas');

select is(
  (select count(*)::int from public.exercises),
  2,
  'A vê o do sistema e o próprio (2), não o de outros'
);

-- A não pode criar exercício do sistema.
select throws_ok(
  $$ insert into public.exercises (origin, name, muscle_group)
     values ('system', 'Hack', 'Peito') $$,
  null,
  null,
  'A não cria exercício do sistema (RLS/insert)'
);

-- public_asset só é permitido em exercício do sistema: falha no exercício de A.
select throws_ok(
  $$ insert into public.exercise_images (exercise_id, storage_provider, public_asset_path, alt_text)
     select id, 'public_asset', '/x.webp', 'alt' from public.exercises
     where owner_id = '11111111-1111-1111-1111-111111111111' limit 1 $$,
  'public_asset só é permitido para exercícios do sistema',
  'trigger bloqueia public_asset em exercício de usuário'
);

-- ---- Usuário B ----
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select is(
  (select count(*)::int from public.exercises where origin = 'user'),
  0,
  'B não enxerga o exercício pessoal de A'
);

select is(
  (select count(*)::int from public.exercises where origin = 'system'),
  1,
  'B enxerga o exercício do sistema'
);

-- ---- Anônimo ----
set local role anon;
set local request.jwt.claims = '';
select is(
  (select count(*)::int from public.exercises),
  0,
  'anônimo não enxerga exercícios'
);

select * from finish();
rollback;
