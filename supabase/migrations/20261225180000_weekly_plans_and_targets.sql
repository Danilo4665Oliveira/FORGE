alter table public.workout_plans
  add column day_of_week smallint check (day_of_week is null or day_of_week between 0 and 6);

create index workout_plans_user_day_idx on public.workout_plans (user_id, day_of_week);

alter table public.session_exercises
  add column target_sets int check (target_sets is null or target_sets > 0),
  add column target_reps_min int check (target_reps_min is null or target_reps_min >= 0),
  add column target_reps_max int check (
    target_reps_max is null or (target_reps_min is not null and target_reps_max >= target_reps_min)
  ),
  add column rest_seconds int check (rest_seconds is null or rest_seconds >= 0);

create function public.reorder_workout_plan_exercise(
  p_plan_id uuid, p_item_id uuid, p_direction text
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_position int;
  neighbor_id uuid;
  neighbor_position int;
begin
  if p_direction is null or p_direction not in ('up', 'down') then
    return false;
  end if;

  perform 1 from public.workout_plans
    where id = p_plan_id and user_id = (select auth.uid()) for update;
  if not found then return false; end if;

  select position into current_position from public.workout_plan_exercises
    where plan_id = p_plan_id and id = p_item_id for update;
  if not found then return false; end if;

  if p_direction = 'up' then
    select id, position into neighbor_id, neighbor_position from public.workout_plan_exercises
      where plan_id = p_plan_id and position < current_position
      order by position desc limit 1 for update;
  else
    select id, position into neighbor_id, neighbor_position from public.workout_plan_exercises
      where plan_id = p_plan_id and position > current_position
      order by position limit 1 for update;
  end if;
  if not found then return true; end if;

  update public.workout_plan_exercises set position = -1 where id = p_item_id;
  update public.workout_plan_exercises set position = current_position where id = neighbor_id;
  update public.workout_plan_exercises set position = neighbor_position where id = p_item_id;
  return true;
end;
$$;

revoke execute on function public.reorder_workout_plan_exercise(uuid, uuid, text) from public, anon;
grant execute on function public.reorder_workout_plan_exercise(uuid, uuid, text) to authenticated;

create function public.create_weekly_workout_plans(p_days jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  new_plan_id uuid;
  day record;
begin
  for day in
    select * from pg_catalog.jsonb_to_recordset(p_days)
      as d(name text, day_of_week smallint, exercises jsonb)
  loop
    insert into public.workout_plans (user_id, name, day_of_week)
      values (owner_id, day.name, day.day_of_week) returning id into new_plan_id;

    insert into public.workout_plan_exercises (
      user_id, plan_id, exercise_id, position, target_sets, target_reps_min, target_reps_max, rest_seconds
    )
    select owner_id, new_plan_id, item.exercise_id, item.position,
      item.target_sets, item.target_reps_min, item.target_reps_max, item.rest_seconds
    from pg_catalog.jsonb_to_recordset(day.exercises)
      as item(exercise_id uuid, position int, target_sets int, target_reps_min int, target_reps_max int, rest_seconds int);
  end loop;
end;
$$;

revoke execute on function public.create_weekly_workout_plans(jsonb) from public, anon;
grant execute on function public.create_weekly_workout_plans(jsonb) to authenticated;
