-- Require a signed-in customer for all property and project contact submissions.
-- Keep public browsing and slot availability reads unchanged.

-- Legacy public INSERT policies allowed anonymous users to create leads and visits.
drop policy if exists leads_insert_public on public.leads;
drop policy if exists visits_insert_public on public.visits;
drop policy if exists leads_insert_authenticated on public.leads;
drop policy if exists visits_insert_authenticated on public.visits;

revoke insert on table public.leads from public, anon;
revoke insert on table public.visits from public, anon;
grant insert on table public.leads to authenticated;
grant insert on table public.visits to authenticated;

create policy leads_insert_authenticated
on public.leads for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and status = 'new'
);

create policy visits_insert_authenticated
on public.visits for insert to authenticated
with check (
  requested_by = (select auth.uid())
  and status = 'requested'
  and confirmed_by is null
);

-- Booking RPC must not be callable by the anonymous role.
revoke all on function public.book_visit(uuid, text, text, text, date, text, integer, text, text, boolean) from public, anon;
grant execute on function public.book_visit(uuid, text, text, text, date, text, integer, text, text, boolean) to authenticated;

-- Project enquiries are recorded through this SECURITY DEFINER RPC.
-- Remove anonymous execution and also enforce authentication inside the function.
create or replace function public.submit_project_enquiry(
  p_project_id uuid,
  p_type text,
  p_name text,
  p_phone text,
  p_email text default null,
  p_date date default null,
  p_time text default null,
  p_message text default null,
  p_consent boolean default false
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_id uuid;
  v_ref text;
begin
  if auth.uid() is null then raise exception 'Sign in to submit a project enquiry'; end if;
  if p_project_id is null then raise exception 'Choose a project'; end if;
  if p_type not in ('enquiry','site_visit') then raise exception 'Invalid request type'; end if;
  if p_consent is distinct from true then raise exception 'Consent is required'; end if;
  if char_length(trim(coalesce(p_name,''))) not between 2 and 100 then raise exception 'Enter your full name'; end if;
  if char_length(regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g')) not between 10 and 15 then raise exception 'Enter a valid phone number'; end if;
  if p_email is not null and char_length(trim(p_email)) > 254 then raise exception 'Email is too long'; end if;
  if p_message is not null and char_length(p_message) > 2000 then raise exception 'Message is too long'; end if;
  if p_type = 'site_visit' and (p_date is null or p_date < current_date or p_date > current_date + 90) then
    raise exception 'Choose a visit date within the next 90 days';
  end if;
  if p_time is not null and p_time not in ('10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00') then
    raise exception 'Choose an available time window';
  end if;
  if not exists (
    select 1 from public.real_estate_projects p
    where p.id = p_project_id and p.is_sample = false
      and p.verification_status in ('pending','verified')
      and p.official_project_url is not null
  ) then raise exception 'This project is not accepting requests'; end if;

  insert into public.project_enquiries(project_id,enquiry_type,full_name,phone,email,preferred_date,preferred_time,message)
  values (p_project_id,p_type,trim(p_name),trim(p_phone),nullif(trim(coalesce(p_email,'')),''),p_date,p_time,nullif(trim(coalesce(p_message,'')),''))
  returning id into v_id;
  v_ref := 'GN-' || upper(substr(replace(v_id::text,'-',''),1,10));
  return jsonb_build_object('reference',v_ref,'status','received');
end;
$$;

revoke all on function public.submit_project_enquiry(uuid,text,text,text,text,date,text,text,boolean) from public, anon;
grant execute on function public.submit_project_enquiry(uuid,text,text,text,text,date,text,text,boolean) to authenticated;
-- Brokerages are governance tables with direct access revoked. Return only the
-- published business phone after verifying the caller is signed in.
create or replace function public.get_public_brokerage_contact(p_brokerage_id uuid)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_phone text;
begin
  if auth.uid() is null then raise exception 'Sign in to view business contact details'; end if;
  select b.public_business_phone into v_phone
  from public.brokerages b
  where b.id = p_brokerage_id
    and b.is_sample = false
    and b.source_id is not null
    and b.verification_status in ('pending','verified');
  return v_phone;
end;
$$;
revoke all on function public.get_public_brokerage_contact(uuid) from public, anon;
grant execute on function public.get_public_brokerage_contact(uuid) to authenticated;
