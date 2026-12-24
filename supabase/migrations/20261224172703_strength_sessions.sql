-- FORGE — Etapa 4: sessões de musculação
-- strength_sessions, session_exercises e sets, com integridade e RLS.

create table public.strength_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  notes text check (notes is null or char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (finished_at is null or finished_at >= started_at),
  unique (user_id, id),
  -- Zera só o plan_id se a ficha for apagada (PG 15+); mantém o user_id.
  constraint ss_plan_fk foreign key (user_id, plan_id)
    references public.workout_plans (user_id, id) on delete set null (plan_id)
);

comment on table public.strength_sessions is 'Execuções de treino de musculação.';

-- No máximo uma sessão ativa (sem finished_at) por usuário.
create unique index ss_one_active_per_user
  on public.strength_sessions (user_id) where finished_at is null;
create index ss_user_started_idx
  on public.strength_sessions (user_id, started_at desc);

create trigger strength_sessions_set_updated_at
  before update on public.strength_sessions
  for each row execute function public.set_updated_at();

alter table public.strength_sessions enable row level security;
create policy "ss_select" on public.strength_sessions for select to authenticated
  using (user_id = (select auth.uid()));
create policy "ss_insert" on public.strength_sessions for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "ss_update" on public.strength_sessions for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "ss_delete" on public.strength_sessions for delete to authenticated
  using (user_id = (select auth.uid()));

create table public.session_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  session_id uuid not null,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  position int not null,
  created_at timestamptz not null default now(),
  constraint se_session_fk foreign key (user_id, session_id)
    references public.strength_sessions (user_id, id) on delete cascade,
  unique (session_id, position),
  unique (user_id, id)
);

create index se_session_idx on public.session_exercises (session_id);
create index se_exercise_idx on public.session_exercises (exercise_id, user_id);

-- Reusa o trigger de visibilidade: exercício do sistema ou do próprio usuário.
create trigger se_check_visibility
  before insert or update on public.session_exercises
  for each row execute function public.check_plan_exercise_visibility();

alter table public.session_exercises enable row level security;
create policy "se_select" on public.session_exercises for select to authenticated
  using (user_id = (select auth.uid()));
create policy "se_insert" on public.session_exercises for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "se_update" on public.session_exercises for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "se_delete" on public.session_exercises for delete to authenticated
  using (user_id = (select auth.uid()));

create table public.sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  session_exercise_id uuid not null,
  set_number int not null check (set_number > 0),
  weight_kg numeric(6, 2) check (weight_kg is null or weight_kg >= 0),
  reps int not null check (reps >= 0),
  completed_at timestamptz not null default now(),
  rest_seconds_taken int check (rest_seconds_taken is null or rest_seconds_taken >= 0),
  created_at timestamptz not null default now(),
  constraint sets_se_fk foreign key (user_id, session_exercise_id)
    references public.session_exercises (user_id, id) on delete cascade,
  unique (session_exercise_id, set_number)
);

create index sets_se_idx on public.sets (session_exercise_id);
create index sets_user_completed_idx on public.sets (user_id, completed_at);

alter table public.sets enable row level security;
create policy "sets_select" on public.sets for select to authenticated
  using (user_id = (select auth.uid()));
create policy "sets_insert" on public.sets for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "sets_update" on public.sets for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "sets_delete" on public.sets for delete to authenticated
  using (user_id = (select auth.uid()));
