-- FORGE — Etapa 5: corrida manual
-- running_activities. Campos reservados (running_workout_id, external_*)
-- para GPS, intervalados e integrações futuras, sem alterar o núcleo.
-- A FK para running_workouts entra na Etapa 6, quando a tabela existir.

create table public.running_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  running_workout_id uuid,
  started_at timestamptz not null,
  distance_km numeric(7, 3) not null check (distance_km > 0),
  duration_seconds int not null check (duration_seconds > 0),
  source text not null default 'manual' check (source in ('manual', 'interval')),
  external_provider text,
  external_id text,
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, id),
  -- Permite vários nulos; evita duplicar a mesma atividade importada.
  unique (user_id, external_provider, external_id),
  -- Intervalado (Etapa 6) exige a referência ao treino.
  constraint ra_interval_requires_workout check (
    source <> 'interval' or running_workout_id is not null
  )
);

comment on table public.running_activities is 'Corridas registradas (manuais ou, futuramente, intervaladas/importadas).';

create index ra_user_started_idx
  on public.running_activities (user_id, started_at desc);

create trigger running_activities_set_updated_at
  before update on public.running_activities
  for each row execute function public.set_updated_at();

alter table public.running_activities enable row level security;
create policy "ra_select" on public.running_activities for select to authenticated
  using (user_id = (select auth.uid()));
create policy "ra_insert" on public.running_activities for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "ra_update" on public.running_activities for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "ra_delete" on public.running_activities for delete to authenticated
  using (user_id = (select auth.uid()));
