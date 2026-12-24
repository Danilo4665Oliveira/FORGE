-- FORGE — Etapa 9: exclusão de conta (LGPD / direito ao esquecimento).
-- RPC que apaga o próprio usuário em auth.users; a cascata (profiles e
-- todas as tabelas do usuário) remove todos os dados. SECURITY DEFINER é
-- intencional: é a única forma de o usuário apagar a própria conta a
-- partir do app (sem service_role no cliente). Só o papel authenticated
-- pode executá-la, e ela age apenas sobre o próprio auth.uid().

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
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_current_user() from public, anon;
grant execute on function public.delete_current_user() to authenticated;
