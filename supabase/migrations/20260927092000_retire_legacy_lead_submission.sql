-- Apply ONLY after the new application is live and verified.
begin;
-- All public submissions must pass server validation. No anonymous RPC bypass.
revoke all on function public.rpc_submit_lead(text,text,text,text,text,text,text,uuid,text,text,text,text,text,integer,text) from public, anon, authenticated;
grant execute on function public.rpc_submit_lead(text,text,text,text,text,text,text,uuid,text,text,text,text,text,integer,text) to service_role;
commit;
