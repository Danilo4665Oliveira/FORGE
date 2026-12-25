-- FORGE — exclusão de conta (LGPD) com exercício pessoal usado em ficha e sessão.
-- Executar com: `supabase test db` (requer Docker).

begin;
select plan(4);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@forge.test'),
  ('22222222-2222-2222-2222-222222222222', 'b@forge.test');

insert into public.exercises (id, origin, owner_id, name, muscle_group) values
  ('eeeeeeee-0000-0000-0000-000000000001', 'user',
   '11111111-1111-1111-1111-111111111111', 'Remada do A', 'Costas'),
  ('eeeeeeee-0000-0000-0000-000000000002', 'user',
   '22222222-2222-2222-2222-222222222222', 'Remada do B', 'Costas');

set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

insert into public.workout_plans (id, user_id, name)
values ('aaaaaaaa-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111', 'Ficha A');
insert into public.workout_plan_exercises (user_id, plan_id, exercise_id, position)
values ('11111111-1111-1111-1111-111111111111',
        'aaaaaaaa-0000-0000-0000-000000000001',
        'eeeeeeee-0000-0000-0000-000000000001', 0);

insert into public.strength_sessions (id, user_id, plan_id)
values ('bbbbbbbb-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'aaaaaaaa-0000-0000-0000-000000000001');
insert into public.session_exercises (user_id, session_id, exercise_id, position)
values ('11111111-1111-1111-1111-111111111111',
        'bbbbbbbb-0000-0000-0000-000000000001',
        'eeeeeeee-0000-0000-0000-000000000001', 0);

select lives_ok(
  $$ select public.delete_current_user() $$,
  'A exclui a própria conta mesmo com exercício pessoal em ficha e sessão'
);

reset role;

select is(
  (select count(*)::int from auth.users
   where id = '11111111-1111-1111-1111-111111111111'),
  0,
  'usuário A removido de auth.users'
);

select is(
  (select count(*)::int from public.exercises
   where owner_id = '11111111-1111-1111-1111-111111111111'),
  0,
  'exercícios pessoais de A removidos'
);

select is(
  (select count(*)::int from public.exercises
   where id = 'eeeeeeee-0000-0000-0000-000000000002'),
  1,
  'dados de B intactos'
);

select * from finish();
rollback;
