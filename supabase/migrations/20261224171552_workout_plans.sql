-- FORGE — Etapa 3: fichas de treino
-- workout_plans (fichas) e workout_plan_exercises (exercícios da ficha).

create table public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  notes text check (notes is null or char_length(notes) <= 1000),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Necessário como alvo da FK composta de workout_plan_exercises.
  unique (user_id, id)
);

comment on table public.workout_plans is 'Fichas de treino de musculação do usuário.';

create index workout_plans_user_idx
  on public.workout_plans (user_id, created_at desc);

create trigger workout_plans_set_updated_at
  before update on public.workout_plans
  for each row execute function public.set_updated_at();

alter table public.workout_plans enable row level security;

create policy "workout_plans_select"
  on public.workout_plans for select to authenticated
  using (user_id = (select auth.uid()));
create policy "workout_plans_insert"
  on public.workout_plans for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "workout_plans_update"
  on public.workout_plans for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "workout_plans_delete"
  on public.workout_plans for delete to authenticated
  using (user_id = (select auth.uid()));

create table public.workout_plan_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  plan_id uuid not null,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  position int not null,
  target_sets int not null default 3 check (target_sets > 0),
  target_reps_min int not null default 8 check (target_reps_min >= 0),
  target_reps_max int not null default 12 check (target_reps_max >= target_reps_min),
  rest_seconds int not null default 90 check (rest_seconds >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- FK composta: o item só aponta para uma ficha do MESMO usuário.
  constraint wpe_plan_fk foreign key (user_id, plan_id)
    references public.workout_plans (user_id, id) on delete cascade,
  unique (plan_id, position)
);

create index wpe_plan_idx on public.workout_plan_exercises (plan_id);
create index wpe_exercise_idx on public.workout_plan_exercises (exercise_id);

create trigger workout_plan_exercises_set_updated_at
  before update on public.workout_plan_exercises
  for each row execute function public.set_updated_at();

-- O exercício referenciado precisa ser do sistema ou do próprio usuário.
-- Necessário porque a FK não respeita a RLS.
create or replace function public.check_plan_exercise_visibility()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.exercises e
    where e.id = new.exercise_id
      and (e.origin = 'system' or e.owner_id = new.user_id)
  ) then
    raise exception 'exercício inválido ou não pertence ao usuário';
  end if;
  return new;
end;
$$;

revoke execute on function public.check_plan_exercise_visibility() from public, anon, authenticated;

create trigger wpe_check_visibility
  before insert or update on public.workout_plan_exercises
  for each row execute function public.check_plan_exercise_visibility();

alter table public.workout_plan_exercises enable row level security;

create policy "wpe_select"
  on public.workout_plan_exercises for select to authenticated
  using (user_id = (select auth.uid()));
create policy "wpe_insert"
  on public.workout_plan_exercises for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "wpe_update"
  on public.workout_plan_exercises for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "wpe_delete"
  on public.workout_plan_exercises for delete to authenticated
  using (user_id = (select auth.uid()));
