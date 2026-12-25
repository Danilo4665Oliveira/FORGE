-- FORGE — correção da exclusão de conta (LGPD).
-- session_exercises e workout_plan_exercises referenciam exercises com
-- `on delete restrict`. Ao apagar auth.users, a cascata a partir de profiles
-- tentava remover os exercícios pessoais antes dos itens de ficha/sessão que
-- os referenciam e falhava. Apaga primeiro as sessões e as fichas do usuário
-- (cascateando seus itens) e só então o usuário.

create or replace function public.delete_current_user()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'não autenticado';
  end if;
  delete from public.strength_sessions where user_id = uid;
  delete from public.workout_plans where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_current_user() from public, anon;
grant execute on function public.delete_current_user() to authenticated;
