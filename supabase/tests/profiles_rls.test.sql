-- FORGE — testes de RLS da tabela `profiles` (pgTAP).
-- Executar com: `supabase test db` (requer Docker / Supabase local).
-- NÃO EXECUTADO na Etapa 1 (sem Docker nesta máquina). Garante o
-- isolamento entre usuários antes de liberar a tabela.

begin;
select plan(7);

-- Dois usuários de teste direto em auth.users; o gatilho cria os perfis.
insert into auth.users (id, email)
values
  ('11111111-1111-1111-1111-111111111111', 'a@forge.test'),
  ('22222222-2222-2222-2222-222222222222', 'b@forge.test');

select is(
  (select count(*)::int from public.profiles),
  2,
  'gatilho handle_new_user cria um perfil por usuário'
);

-- ---- Usuário A ----
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

select is(
  (select count(*)::int from public.profiles),
  1,
  'A enxerga apenas o próprio perfil'
);

select is(
  (select id from public.profiles),
  '11111111-1111-1111-1111-111111111111'::uuid,
  'o perfil visível para A é o de A'
);

-- A não consegue alterar o perfil de B (0 linhas afetadas).
update public.profiles set display_name = 'invasor'
  where id = '22222222-2222-2222-2222-222222222222';
select is(
  (select count(*)::int from public.profiles
     where display_name = 'invasor'),
  0,
  'A não altera o perfil de B'
);

-- A atualiza o próprio perfil.
update public.profiles set display_name = 'Ana'
  where id = '11111111-1111-1111-1111-111111111111';
select is(
  (select display_name from public.profiles
     where id = '11111111-1111-1111-1111-111111111111'),
  'Ana',
  'A atualiza o próprio perfil'
);

-- ---- Usuário B ----
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';
select is(
  (select count(*)::int from public.profiles),
  1,
  'B enxerga apenas o próprio perfil'
);

-- ---- Anônimo ----
set local role anon;
set local request.jwt.claims = '';
select is(
  (select count(*)::int from public.profiles),
  0,
  'anônimo não enxerga nenhum perfil'
);

select * from finish();
rollback;
