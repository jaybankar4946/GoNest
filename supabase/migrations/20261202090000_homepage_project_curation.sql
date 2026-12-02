-- Homepage New Projects curation.
alter table public.real_estate_projects
  add column if not exists is_featured boolean not null default false,
  add column if not exists homepage_display_order integer not null default 0;

create or replace function public.admin_get_all_projects_for_homepage()
returns jsonb language plpgsql stable security definer
set search_path = pg_catalog, public, pg_temp as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception using errcode = '42501', message = 'admin access required';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',p.id,'official_name',p.official_name,'public_address',p.public_address,
      'rera_number',p.rera_number,'construction_status',p.construction_status,
      'inventory_status',p.inventory_status,'verification_status',p.verification_status,
      'official_project_url',p.official_project_url,'updated_at',p.updated_at,
      'is_sample',p.is_sample,'is_featured',p.is_featured,
      'homepage_display_order',p.homepage_display_order,
      'developer',jsonb_build_object('operating_brand',d.operating_brand),
      'city',jsonb_build_object('name',c.name),
      'locality',case when l.id is null then null else jsonb_build_object('name',l.name) end
    ) order by p.updated_at desc)
    from public.real_estate_projects p
    left join public.developers d on d.id=p.developer_id
    left join public.cities c on c.id=p.city_id
    left join public.localities l on l.id=p.locality_id
    where p.is_sample=false
  ),'[]'::jsonb);
end; $$;

create or replace function public.admin_set_homepage_project(
  p_project_id uuid, p_is_featured boolean, p_display_order integer default 0
) returns void language plpgsql security definer
set search_path = pg_catalog, public, pg_temp as $$
declare v_status text;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception using errcode = '42501', message = 'admin access required';
  end if;
  select verification_status into v_status from public.real_estate_projects
  where id=p_project_id and is_sample=false for update;
  if not found then raise exception using errcode = 'P0002', message = 'real project not found'; end if;
  if p_is_featured and v_status <> 'verified' then
    raise exception using errcode = '22023', message = 'only verified projects can be featured';
  end if;
  update public.real_estate_projects
  set is_featured=p_is_featured,
      homepage_display_order=greatest(coalesce(p_display_order,0),0),
      updated_at=now()
  where id=p_project_id and is_sample=false;
end; $$;

create or replace function public.get_homepage_featured_projects(
  p_city_name text default 'Thane', p_limit integer default 10
) returns jsonb language sql stable security definer
set search_path = pg_catalog, public, pg_temp as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.homepage_display_order asc,x.updated_at desc),'[]'::jsonb)
  from (
    select p.id,p.official_name,p.public_address,p.configurations,
      p.published_price_min_inr,p.published_price_max_inr,p.construction_status,
      p.cover_image_url,p.gallery_image_urls,p.updated_at,
      c.name as city,jsonb_build_object('name',l.name) as locality,
      jsonb_build_object('operating_brand',d.operating_brand) as developer,
      p.homepage_display_order
    from public.real_estate_projects p
    join public.cities c on c.id=p.city_id
    left join public.localities l on l.id=p.locality_id
    left join public.developers d on d.id=p.developer_id
    where p.is_sample=false and p.is_featured=true
      and p.verification_status='verified'
      and p.official_project_url is not null
      and (p_city_name is null or c.name=p_city_name)
    order by p.homepage_display_order asc,p.updated_at desc
    limit greatest(1,least(coalesce(p_limit,10),24))
  ) x;
$$;

revoke all on function public.admin_get_all_projects_for_homepage() from public, anon;
grant execute on function public.admin_get_all_projects_for_homepage() to authenticated;
revoke all on function public.admin_set_homepage_project(uuid,boolean,integer) from public, anon;
grant execute on function public.admin_set_homepage_project(uuid,boolean,integer) to authenticated;
revoke all on function public.get_homepage_featured_projects(text,integer) from public;
grant execute on function public.get_homepage_featured_projects(text,integer) to anon, authenticated;
