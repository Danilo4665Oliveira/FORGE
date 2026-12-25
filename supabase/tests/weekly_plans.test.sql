begin;
select plan(8);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'weekly-a@forge.test'),
  ('22222222-2222-2222-2222-222222222222', 'weekly-b@forge.test');

set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

select public.create_weekly_workout_plans(
  jsonb_build_array(
    jsonb_build_object('name', 'Treino A', 'day_of_week', 1, 'exercises', (
      select jsonb_agg(jsonb_build_object(
        'exercise_id', id, 'position', case when name = 'Supino inclinado' then 0 else 2 end,
        'target_sets', 3, 'target_reps_min', 10, 'target_reps_max', 10, 'rest_seconds', 60
      ))
      from public.exercises where origin = 'system' and name in ('Supino inclinado', 'Crucifixo')
    )),
    '{"name":"Treino B","day_of_week":3,"exercises":[]}'::jsonb
  )
);

select is(
  (select array_agg(day_of_week::int order by day_of_week) from public.workout_plans),
  array[1, 3], 'cria as fichas nos dias do modelo'
);
select is(
  (select array_agg(rest_seconds order by position) from public.workout_plan_exercises),
  array[60, 60], 'salva os descansos do modelo'
);

select is(public.reorder_workout_plan_exercise(
  (select id from public.workout_plans where day_of_week = 1),
  (select id from public.workout_plan_exercises where position = 0), 'down'
), true, 'move para o vizinho mesmo com intervalo nas posições');
select is(
  (select e.name from public.workout_plan_exercises w join public.exercises e on e.id = w.exercise_id
    where w.position = 0),
  'Crucifixo', 'a primeira posição passa a ser do vizinho'
);

select throws_ok(
  $$ select public.create_weekly_workout_plans('[{"name":"Válido","day_of_week":2},
    {"name":"Inválido","day_of_week":7}]'::jsonb) $$,
  '23514', null, 'rejeita um dia fora da semana'
);
select is(
  (select count(*)::int from public.workout_plans),
  2, 'não cria fichas parciais quando o modelo falha'
);

select set_config('test.weekly_plan', (select id::text from public.workout_plans where day_of_week = 1), true);
select set_config('test.weekly_item', (select id::text from public.workout_plan_exercises where position = 0), true);
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select is(
  (select count(*)::int from public.workout_plans),
  0, 'não revela as fichas de outro usuário'
);
select is(public.reorder_workout_plan_exercise(
  current_setting('test.weekly_plan')::uuid, current_setting('test.weekly_item')::uuid, 'down'
), false, 'não permite reordenar a ficha de outro usuário');

select * from finish();
rollback;
