-- FORGE — fortalecimento das funções (resolve avisos dos advisors):
-- 1) search_path fixo em set_updated_at;
-- 2) remove a exposição das funções como RPC (sem EXECUTE para public/anon/authenticated).
-- Os gatilhos continuam funcionando: a execução por trigger não depende do EXECUTE.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
