-- FORGE — testes de RLS/integridade de workout_plans e workout_plan_exercises.
-- Executar com: `supabase test db` (requer Docker). NÃO EXECUTADO na Etapa 3.

begin;
select plan(5);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@forge.test'),
  ('22222222-2222-2222-2222-222222222222', 'b@forge.test');

insert into public.exercises (origin, name, muscle_group)
values ('system', 'Supino reto', 'Peito');

-- Exercício pessoal de B.
insert into public.exercises (origin, owner_id, name, muscle_group)
values ('user', '22222222-2222-2222-2222-222222222222', 'Segredo do B', 'Peito');

-- ---- Usuário A ----
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

insert into public.workout_plans (id, user_id, name)
values ('aaaaaaaa-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111', 'Treino A');

-- A adiciona um exercício do sistema (ok).
insert into public.workout_plan_exercises (user_id, plan_id, exercise_id, position)
select '11111111-1111-1111-1111-111111111111',
       'aaaaaaaa-0000-0000-0000-000000000001', id, 0
from public.exercises where origin = 'system' limit 1;

select is(
  (select count(*)::int from public.workout_plan_exercises),
  1,
  'A tem 1 exercício na ficha'
);

-- A não pode adicionar o exercício privado de B (trigger de visibilidade).
select throws_ok(
  $$ insert into public.workout_plan_exercises (user_id, plan_id, exercise_id, position)
     select '11111111-1111-1111-1111-111111111111',
            'aaaaaaaa-0000-0000-0000-000000000001', id, 1
     from public.exercises where name = 'Segredo do B' $$,
  'exercício inválido ou não pertence ao usuário',
  'trigger bloqueia exercício privado de outro usuário'
);

-- ---- Usuário B ----
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select is(
  (select count(*)::int from public.workout_plans),
  0,
  'B não enxerga a ficha de A'
);

select is(
  (select count(*)::int from public.workout_plan_exercises),
  0,
  'B não enxerga os itens da ficha de A'
);

-- ---- Anônimo ----
set local role anon;
set local request.jwt.claims = '';
select is(
  (select count(*)::int from public.workout_plans),
  0,
  'anônimo não enxerga fichas'
);

select * from finish();
rollback;
