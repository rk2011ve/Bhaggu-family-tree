-- Step 5: secure live data for the Bhaggu Family Tree.
-- Run after supabase/schema.sql for an existing installation.
-- Public visitors receive relationship data only. Contact and personal details
-- remain protected by row-level security and require approved email access.

alter table public.families
  add column if not exists slug text,
  add column if not exists public_tree_enabled boolean not null default false;

create unique index if not exists families_slug_idx
  on public.families (lower(slug)) where slug is not null;

alter table public.family_members
  add column if not exists alternate_name text,
  add column if not exists email text;

update public.families
set name = 'Bhaggu Family',
    slug = 'bhaggu-family-tree',
    public_tree_enabled = true
where name = 'Rahman Family';

create table if not exists public.family_access (
  family_id uuid not null references public.families(id) on delete cascade,
  email text not null,
  role public.family_role not null default 'member',
  enabled boolean not null default true,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (family_id, email),
  constraint family_access_email_lowercase check (email = lower(trim(email)))
);

insert into public.family_access (family_id, email, role)
select id, 'rk2011ve@gmail.com', 'admin'
from public.families
where slug = 'bhaggu-family-tree'
on conflict (family_id, email) do update
set role = 'admin', enabled = true;

alter table public.family_access enable row level security;

drop policy if exists "admins read family access" on public.family_access;
create policy "admins read family access"
  on public.family_access for select to authenticated
  using (family_id = public.current_family_id() and public.is_family_admin());

create or replace function public.claim_family_access()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  login_email text := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  access_row public.family_access;
begin
  if auth.uid() is null or login_email = '' then
    raise exception 'A verified email login is required';
  end if;

  select * into access_row
  from public.family_access
  where email = login_email and enabled = true
  order by case when role = 'admin' then 0 else 1 end
  limit 1;

  if access_row.family_id is null then
    raise exception 'This email is not approved for family updates';
  end if;

  insert into public.profiles (id, family_id, display_name, role)
  values (
    auth.uid(),
    access_row.family_id,
    coalesce(auth.jwt() ->> 'email', 'Family member'),
    access_row.role
  )
  on conflict (id) do update
  set family_id = excluded.family_id,
      display_name = excluded.display_name,
      role = excluded.role;

  return jsonb_build_object(
    'family_id', access_row.family_id,
    'role', access_row.role,
    'email', login_email
  );
end;
$$;

-- Deliberately returns no birth date, phone, email, location, notes, photo path,
-- creator, or review data. This is the only anonymous family-data endpoint.
create or replace function public.get_public_family_tree(family_slug text default 'bhaggu-family-tree')
returns table (
  id uuid,
  name text,
  alternate_name text,
  branch text,
  spouse_id uuid,
  father_id uuid,
  mother_id uuid
)
language sql
stable
security definer
set search_path = public
as $$
  select
    member.id,
    member.name,
    member.alternate_name,
    member.branch,
    member.spouse_id,
    member.father_id,
    member.mother_id
  from public.family_members member
  join public.families family on family.id = member.family_id
  where lower(family.slug) = lower(trim(family_slug))
    and family.public_tree_enabled = true
    and member.is_visible = true
  order by member.name;
$$;

create or replace function public.reject_change_request(request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_family_admin() then
    raise exception 'Admin access required';
  end if;

  update public.change_requests
  set status = 'rejected', reviewed_by = auth.uid(), reviewed_at = now()
  where id = request_id
    and family_id = public.current_family_id()
    and status = 'pending';

  if not found then raise exception 'Pending request not found'; end if;
end;
$$;

create or replace function public.approve_change_request(request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.change_requests;
  item jsonb;
begin
  if not public.is_family_admin() then raise exception 'Admin access required'; end if;

  select * into req
  from public.change_requests
  where id = request_id
    and family_id = public.current_family_id()
    and status = 'pending'
  for update;

  if req.id is null then raise exception 'Pending request not found'; end if;

  if req.change_type = 'add' then
    insert into public.family_members (
      id, family_id, name, alternate_name, birth_date, branch, phone, email,
      location, notes, photo_url, spouse_id, father_id, mother_id, created_by
    ) values (
      coalesce((req.payload ->> 'id')::uuid, gen_random_uuid()), req.family_id,
      req.payload ->> 'name', req.payload ->> 'alternate_name',
      nullif(req.payload ->> 'birth_date', '')::date, req.payload ->> 'branch',
      req.payload ->> 'phone', lower(req.payload ->> 'email'),
      req.payload ->> 'location', req.payload ->> 'notes', req.payload ->> 'photo_url',
      nullif(req.payload ->> 'spouse_id', '')::uuid,
      nullif(req.payload ->> 'father_id', '')::uuid,
      nullif(req.payload ->> 'mother_id', '')::uuid, req.submitted_by
    );
  elsif req.change_type = 'edit' then
    update public.family_members
    set name = req.payload ->> 'name',
        alternate_name = req.payload ->> 'alternate_name',
        birth_date = nullif(req.payload ->> 'birth_date', '')::date,
        branch = req.payload ->> 'branch', phone = req.payload ->> 'phone',
        email = lower(req.payload ->> 'email'), location = req.payload ->> 'location',
        notes = req.payload ->> 'notes', photo_url = req.payload ->> 'photo_url',
        spouse_id = nullif(req.payload ->> 'spouse_id', '')::uuid,
        father_id = nullif(req.payload ->> 'father_id', '')::uuid,
        mother_id = nullif(req.payload ->> 'mother_id', '')::uuid,
        updated_at = now()
    where id = req.member_id and family_id = req.family_id;
  else
    delete from public.family_members where family_id = req.family_id;
    for item in select * from jsonb_array_elements(req.payload -> 'members') loop
      insert into public.family_members (
        id, family_id, name, alternate_name, birth_date, branch, phone, email,
        location, notes, photo_url, created_by
      ) values (
        (item ->> 'id')::uuid, req.family_id, item ->> 'name', item ->> 'alternate_name',
        nullif(item ->> 'birth_date', '')::date, item ->> 'branch', item ->> 'phone',
        lower(item ->> 'email'), item ->> 'location', item ->> 'notes',
        item ->> 'photo_url', req.submitted_by
      );
    end loop;
    for item in select * from jsonb_array_elements(req.payload -> 'members') loop
      update public.family_members
      set spouse_id = nullif(item ->> 'spouse_id', '')::uuid,
          father_id = nullif(item ->> 'father_id', '')::uuid,
          mother_id = nullif(item ->> 'mother_id', '')::uuid
      where id = (item ->> 'id')::uuid and family_id = req.family_id;
    end loop;
  end if;

  update public.change_requests
  set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now()
  where id = req.id;
end;
$$;

create or replace function public.admin_update_member(member_id uuid, member_changes jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_family_admin() then
    raise exception 'Admin access required';
  end if;

  update public.family_members
  set name = coalesce(nullif(trim(member_changes ->> 'name'), ''), name),
      alternate_name = case when member_changes ? 'alternate_name' then nullif(trim(member_changes ->> 'alternate_name'), '') else alternate_name end,
      birth_date = case when member_changes ? 'birth_date' then nullif(member_changes ->> 'birth_date', '')::date else birth_date end,
      phone = case when member_changes ? 'phone' then nullif(trim(member_changes ->> 'phone'), '') else phone end,
      email = case when member_changes ? 'email' then nullif(lower(trim(member_changes ->> 'email')), '') else email end,
      location = case when member_changes ? 'location' then nullif(trim(member_changes ->> 'location'), '') else location end,
      notes = case when member_changes ? 'notes' then nullif(trim(member_changes ->> 'notes'), '') else notes end,
      updated_at = now()
  where id = member_id and family_id = public.current_family_id();

  if not found then raise exception 'Family member not found'; end if;
end;
$$;

create or replace function public.admin_delete_member(member_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_family uuid := public.current_family_id();
  target_generation integer;
begin
  if not public.is_family_admin() then
    raise exception 'Admin access required';
  end if;

  if exists (
    select 1 from public.family_members
    where family_id = target_family
      and (father_id = member_id or mother_id = member_id)
  ) then
    raise exception 'Remove recorded descendants first';
  end if;

  with recursive generations as (
    select member.id, 1 as generation
    from public.family_members member
    where member.family_id = target_family
      and member.father_id is null
      and member.mother_id is null
    union all
    select child.id, parent.generation + 1
    from generations parent
    join public.family_members child
      on child.family_id = target_family
     and (child.father_id = parent.id or child.mother_id = parent.id)
  )
  select max(generation) into target_generation
  from generations where id = member_id;

  if target_generation is null then raise exception 'Family member not found'; end if;
  if target_generation < 7 then raise exception 'Only generation 7 and later can be deleted'; end if;

  delete from public.family_members
  where id = member_id and family_id = target_family;
end;
$$;

-- Approval and rejection happen only through audited server-side functions.
drop policy if exists "admins update changes" on public.change_requests;

revoke all on function public.claim_family_access() from public;
revoke all on function public.get_public_family_tree(text) from public;
revoke all on function public.reject_change_request(uuid) from public;
revoke all on function public.admin_update_member(uuid, jsonb) from public;
revoke all on function public.admin_delete_member(uuid) from public;

grant execute on function public.get_public_family_tree(text) to anon, authenticated;
grant execute on function public.claim_family_access() to authenticated;
grant execute on function public.reject_change_request(uuid) to authenticated;
grant execute on function public.admin_update_member(uuid, jsonb) to authenticated;
grant execute on function public.admin_delete_member(uuid) to authenticated;
