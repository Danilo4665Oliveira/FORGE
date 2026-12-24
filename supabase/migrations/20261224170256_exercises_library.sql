-- FORGE — Etapa 2: biblioteca de exercícios
-- Tabelas exercises e exercise_images, com integridade e RLS.

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  origin text not null check (origin in ('system', 'user')),
  owner_id uuid references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  muscle_group text not null check (
    muscle_group in (
      'Peito', 'Costas', 'Pernas', 'Ombros', 'Bíceps', 'Tríceps',
      'Abdômen', 'Glúteos', 'Panturrilha', 'Antebraço', 'Corpo inteiro'
    )
  ),
  equipment text check (equipment is null or char_length(equipment) <= 80),
  description text check (description is null or char_length(description) <= 1000),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint exercises_origin_owner check (
    (origin = 'system' and owner_id is null)
    or (origin = 'user' and owner_id is not null)
  )
);

comment on table public.exercises is 'Biblioteca de exercícios: padrão do sistema (origin=system) e personalizados do usuário (origin=user).';

-- Unicidade de nome: global para o sistema, por usuário para personalizados.
create unique index exercises_system_name_key
  on public.exercises (lower(name)) where origin = 'system';
create unique index exercises_user_name_key
  on public.exercises (owner_id, lower(name)) where origin = 'user';
create index exercises_owner_idx
  on public.exercises (owner_id) where origin = 'user';

create trigger exercises_set_updated_at
  before update on public.exercises
  for each row execute function public.set_updated_at();

alter table public.exercises enable row level security;

create policy "exercises_select"
  on public.exercises for select to authenticated
  using (origin = 'system' or owner_id = (select auth.uid()));

create policy "exercises_insert"
  on public.exercises for insert to authenticated
  with check (origin = 'user' and owner_id = (select auth.uid()));

create policy "exercises_update"
  on public.exercises for update to authenticated
  using (origin = 'user' and owner_id = (select auth.uid()))
  with check (origin = 'user' and owner_id = (select auth.uid()));

create policy "exercises_delete"
  on public.exercises for delete to authenticated
  using (origin = 'user' and owner_id = (select auth.uid()));

-- Imagens demonstrativas. Três provedores de armazenamento, um por linha.
create table public.exercise_images (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  position int not null default 0,
  storage_provider text not null check (
    storage_provider in ('public_asset', 'supabase_storage', 'external_url')
  ),
  public_asset_path text,
  storage_bucket text,
  storage_path text,
  external_url text,
  alt_text text not null check (char_length(alt_text) between 1 and 200),
  created_at timestamptz not null default now(),
  unique (exercise_id, position),
  constraint exercise_images_provider_fields check (
    (storage_provider = 'public_asset'
      and public_asset_path is not null
      and storage_bucket is null and storage_path is null and external_url is null)
    or (storage_provider = 'supabase_storage'
      and storage_bucket is not null and storage_path is not null
      and public_asset_path is null and external_url is null)
    or (storage_provider = 'external_url'
      and external_url is not null
      and public_asset_path is null and storage_bucket is null and storage_path is null)
  )
);

create index exercise_images_exercise_idx
  on public.exercise_images (exercise_id);

-- public_asset só é permitido em exercícios do sistema.
create or replace function public.check_exercise_image_rules()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.storage_provider = 'public_asset' then
    if not exists (
      select 1 from public.exercises e
      where e.id = new.exercise_id and e.origin = 'system'
    ) then
      raise exception 'public_asset só é permitido para exercícios do sistema';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.check_exercise_image_rules() from public, anon, authenticated;

create trigger exercise_images_check_rules
  before insert or update on public.exercise_images
  for each row execute function public.check_exercise_image_rules();

alter table public.exercise_images enable row level security;

create policy "exercise_images_select"
  on public.exercise_images for select to authenticated
  using (
    exists (
      select 1 from public.exercises e
      where e.id = exercise_id
        and (e.origin = 'system' or e.owner_id = (select auth.uid()))
    )
  );

create policy "exercise_images_insert"
  on public.exercise_images for insert to authenticated
  with check (
    exists (
      select 1 from public.exercises e
      where e.id = exercise_id
        and e.origin = 'user' and e.owner_id = (select auth.uid())
    )
  );

create policy "exercise_images_update"
  on public.exercise_images for update to authenticated
  using (
    exists (
      select 1 from public.exercises e
      where e.id = exercise_id
        and e.origin = 'user' and e.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.exercises e
      where e.id = exercise_id
        and e.origin = 'user' and e.owner_id = (select auth.uid())
    )
  );

create policy "exercise_images_delete"
  on public.exercise_images for delete to authenticated
  using (
    exists (
      select 1 from public.exercises e
      where e.id = exercise_id
        and e.origin = 'user' and e.owner_id = (select auth.uid())
    )
  );
