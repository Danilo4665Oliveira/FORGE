-- FORGE — concede privilégios de tabela aos papéis do Supabase.
-- Em Postgres/Supabase, o GRANT é uma camada anterior à RLS: sem ele, o
-- papel `authenticated` não acessa a tabela mesmo com políticas corretas.
-- A RLS continua filtrando as linhas. `anon` não recebe nada (acesso só
-- para autenticados).

grant select, insert, update, delete on public.profiles to authenticated, service_role;
grant select, insert, update, delete on public.exercises to authenticated, service_role;
grant select, insert, update, delete on public.exercise_images to authenticated, service_role;

-- Tabelas futuras criadas por este papel já nascem com os privilégios certos.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated, service_role;
