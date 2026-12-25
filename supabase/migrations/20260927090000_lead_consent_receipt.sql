-- Apply before deploying the application changes. Existing leads are retained.
begin;
alter table public.leads add column if not exists consent_receipt jsonb;

create or replace function public.rpc_submit_consented_lead(p_payload jsonb, p_consent jsonb)
returns setof public.leads language plpgsql security definer set search_path = public as $$
declare v_lead public.leads;
begin
  if p_consent is null
    or p_consent->>'version' is distinct from '2026-09-27-v1'
    or p_consent->'collection' is distinct from 'true'::jsonb
    or p_consent->'sharing' is distinct from 'true'::jsonb then
    raise exception 'consent_required';
  end if;
  insert into public.leads (
    name, phone, email, sido, sigungu, situation, message, target_accountant_id, status,
    category, business_type, monthly_revenue, industry, has_accountant, employee_count,
    lead_quality, consent_receipt
  ) values (
    p_payload->>'p_name', p_payload->>'p_phone', p_payload->>'p_email',
    p_payload->>'p_sido', p_payload->>'p_sigungu', p_payload->>'p_situation',
    p_payload->>'p_message', (p_payload->>'p_target_accountant_id')::uuid, 'new',
    p_payload->>'p_category', p_payload->>'p_business_type', p_payload->>'p_monthly_revenue',
    p_payload->>'p_industry', p_payload->>'p_has_accountant',
    (p_payload->>'p_employee_count')::integer, p_payload->>'p_lead_quality',
    p_consent || jsonb_build_object('recordedAt', now())
  ) returning * into v_lead;
  return next v_lead;
end;
$$;
revoke all on function public.rpc_submit_consented_lead(jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.rpc_submit_consented_lead(jsonb,jsonb) to service_role;
commit;
