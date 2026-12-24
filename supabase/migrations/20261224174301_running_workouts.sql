-- FORGE — Etapa 6: treinos intervalados
-- running_workouts (modelos) e running_workout_segments (trechos),
-- e a FK reservada em running_activities para a Etapa 6.

create table public.running_workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, id)
);

comment on table public.running_workouts is 'Modelos de treino intervalado de corrida.';

create index rw_user_idx on public.running_workouts (user_id, created_at desc);

create trigger running_workouts_set_updated_at
  before update on public.running_workouts
  for each row execute function public.set_updated_at();

alter table public.running_workouts enable row level security;
create policy "rw_select" on public.running_workouts for select to authenticated
  using (user_id = (select auth.uid()));
create policy "rw_insert" on public.running_workouts for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "rw_update" on public.running_workouts for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "rw_delete" on public.running_workouts for delete to authenticated
  using (user_id = (select auth.uid()));

create table public.running_workout_segments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  workout_id uuid not null,
  position int not null,
  kind text not null check (
    kind in ('aquecimento', 'trabalho', 'recuperacao', 'desaquecimento')
  ),
  duration_seconds int check (duration_seconds is null or duration_seconds > 0),
  distance_km numeric(7, 3) check (distance_km is null or distance_km > 0),
  target_pace_seconds_per_km int check (
    target_pace_seconds_per_km is null or target_pace_seconds_per_km > 0
  ),
  created_at timestamptz not null default now(),
  constraint rws_workout_fk foreign key (user_id, workout_id)
    references public.running_workouts (user_id, id) on delete cascade,
  unique (workout_id, position),
  -- Exatamente um entre duração (por tempo) e distância (por distância).
  constraint rws_time_or_distance check (
    (duration_seconds is not null and distance_km is null)
    or (duration_seconds is null and distance_km is not null)
  )
);

create index rws_workout_idx on public.running_workout_segments (workout_id);

alter table public.running_workout_segments enable row level security;
create policy "rws_select" on public.running_workout_segments for select to authenticated
  using (user_id = (select auth.uid()));
create policy "rws_insert" on public.running_workout_segments for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "rws_update" on public.running_workout_segments for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "rws_delete" on public.running_workout_segments for delete to authenticated
  using (user_id = (select auth.uid()));

-- FK que estava reservada em running_activities (Etapa 5).
alter table public.running_activities
  add constraint ra_workout_fk foreign key (user_id, running_workout_id)
  references public.running_workouts (user_id, id) on delete set null (running_workout_id);
