-- FORGE — Etapa 1: perfis de usuário
-- Cria a tabela `profiles` (1:1 com auth.users), o gatilho que a popula no
-- cadastro, o gatilho de updated_at e as políticas de RLS. Isolamento por
-- usuário é garantido no banco.

-- Função utilitária: mantém `updated_at` em dia.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Perfil público do usuário (1:1 com auth.users).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint display_name_tamanho check (
    display_name is null or char_length(display_name) between 1 and 80
  )
);

comment on table public.profiles is 'Perfil do usuário, 1:1 com auth.users.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Cria o perfil automaticamente quando um usuário se cadastra.
-- `security definer` com search_path fixo (boa prática de segurança).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Row Level Security: cada usuário só enxerga e altera o próprio perfil.
alter table public.profiles enable row level security;

create policy "profiles_select_proprio"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_proprio"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_proprio"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Sem política de delete: o perfil é removido em cascata com auth.users.
