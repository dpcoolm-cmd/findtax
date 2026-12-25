-- Apply before the new dashboard. Prevent expired unlocks and duplicate charges.
begin;
create or replace function public.rpc_partner_unlock_lead(p_lead_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_partner uuid;
  base_amt bigint;
  final_amt bigint;
  disc_until timestamptz;
  v_is_founder boolean;
  bal bigint;
  l_situation text;
  ta int;
begin
  v_partner := public.internal_resolve_partner_id();
  if v_partner is null then
    return json_build_object('ok', false, 'error', 'not_partner');
  end if;
  perform 1 from public.partners where id=v_partner and status='approved' for update;
  if not found then return json_build_object('ok',false,'error','not_partner'); end if;
  perform 1 from public.lead_partner_assignments where partner_id=v_partner and lead_id=p_lead_id for update;
  if not exists (
    select 1 from public.lead_partner_assignments
    where partner_id = v_partner and lead_id = p_lead_id
  ) then
    return json_build_object('ok', false, 'error', 'not_assigned');
  end if;
  if exists (
    select 1 from public.lead_partner_assignments
    where partner_id = v_partner and lead_id = p_lead_id and unlocked_at is not null
  ) then
    return json_build_object('ok', true, 'already_unlocked', true);
  end if;

  if exists (select 1 from public.lead_partner_assignments where partner_id=v_partner and lead_id=p_lead_id and (match_status in ('expired','rejected') or expires_at <= now())) then
    return json_build_object('ok',false,'error','assignment_expired');
  end if;
  select situation into l_situation from public.leads where id = p_lead_id;
  base_amt := public.internal_get_unlock_base_amount(l_situation);

  select founder_discount_until, is_founder
  into disc_until, v_is_founder
  from public.partners where id = v_partner for update;

  if v_is_founder then
    final_amt := 0;
  elsif disc_until is not null and disc_until > now() then
    final_amt := ceil(base_amt * 0.8);
  else
    final_amt := base_amt;
  end if;

  if final_amt > 0 then
    select points_balance into bal from public.partners where id = v_partner;
    if bal < final_amt then
      return json_build_object('ok', false, 'error', 'insufficient_balance',
        'required', final_amt, 'balance', bal);
    end if;
  end if;

  update public.partners
  set
    points_balance = points_balance - final_amt,
    total_accepted = total_accepted + 1,
    consecutive_expired = 0,
    updated_at = now()
  where id = v_partner;

  select total_accepted into ta from public.partners where id = v_partner;
  update public.partners
  set
    response_rate = case
      when coalesce(total_assigned,0)>0
      then least(1.0, greatest(0.0, ta::double precision/total_assigned::double precision))
      else response_rate end,
    updated_at = now()
  where id = v_partner;

  update public.lead_partner_assignments
  set unlocked_at = now(), unlock_points_charged = final_amt, match_status = 'responded'
  where partner_id = v_partner and lead_id = p_lead_id;

  insert into public.point_ledger (partner_id, amount, balance_after, entry_type, lead_id, meta)
  values (
    v_partner,
    -final_amt,
    (select points_balance from public.partners where id = v_partner),
    case
      when v_is_founder then 'lead_unlock'::point_ledger_entry_type
      when disc_until is not null and disc_until > now() and final_amt > 0
        then 'lead_unlock_discount'::point_ledger_entry_type
      else 'lead_unlock'::point_ledger_entry_type
    end,
    p_lead_id,
    case when v_is_founder
      then json_build_object('base_amount', base_amt, 'charged', final_amt, 'note', 'Open Beta Founder Unlimited Pass')
      else json_build_object('base_amount', base_amt, 'charged', final_amt)
    end
  );

  return json_build_object(
    'ok', true, 'charged', final_amt,
    'founder_pass', v_is_founder,
    'balance_after', (select points_balance from public.partners where id = v_partner)
  );
end;
$$;

create or replace function public.rpc_partner_lead_quote(p_lead_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare p public.partners; a public.lead_partner_assignments; amount bigint; situation_key text;
begin
  select * into p from public.partners where user_id = auth.uid() and status = 'approved';
  if not found then return json_build_object('ok',false,'error','not_partner'); end if;
  select * into a from public.lead_partner_assignments where partner_id=p.id and lead_id=p_lead_id;
  if not found then return json_build_object('ok',false,'error','not_assigned'); end if;
  if a.unlocked_at is not null then return json_build_object('ok',true,'points',0,'already_unlocked',true); end if;
  if a.match_status in ('expired','rejected') or a.expires_at <= now() then
    return json_build_object('ok',false,'error','assignment_expired');
  end if;
  select situation into situation_key from public.leads where id=p_lead_id;
  amount := public.internal_get_unlock_base_amount(situation_key);
  if p.is_founder then amount := 0;
  elsif p.founder_discount_until > now() then amount := ceil(amount * 0.8); end if;
  return json_build_object('ok',true,'points',amount,'balance',p.points_balance);
end;
$$;
revoke all on function public.rpc_partner_lead_quote(uuid) from public, anon;
grant execute on function public.rpc_partner_lead_quote(uuid) to authenticated;

create or replace function public.rpc_partner_unlock_lead_quoted(p_lead_id uuid, p_expected_points bigint)
returns json language plpgsql security definer set search_path = public as $$
declare q json;
begin
  -- Serialize this account and hold the pricing row through the charge.
  perform 1 from public.partners where user_id=auth.uid() and status='approved' for update;
  perform 1 from public.app_settings where key='lead_pricing' for share;
  q := public.rpc_partner_lead_quote(p_lead_id);
  if not coalesce((q->>'ok')::boolean,false) then return q; end if;
  if coalesce((q->>'already_unlocked')::boolean,false) then return q; end if;
  if p_expected_points is null or (q->>'points')::bigint <> p_expected_points then
    return json_build_object('ok',false,'error','price_changed');
  end if;
  return public.rpc_partner_unlock_lead(p_lead_id);
end;
$$;
revoke all on function public.rpc_partner_unlock_lead_quoted(uuid,bigint) from public, anon;
grant execute on function public.rpc_partner_unlock_lead_quoted(uuid,bigint) to authenticated;

commit;
