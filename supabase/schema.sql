-- Kinfolk Supabase schema
-- Run this entire file once in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create type public.family_role as enum ('member', 'admin');
create type public.change_kind as enum ('add', 'edit', 'import');
create type public.review_status as enum ('pending', 'approved', 'rejected');

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  alternate_name text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  display_name text,
  role public.family_role not null default 'member',
  created_at timestamptz not null default now()
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  code_hash text not null unique,
  role public.family_role not null default 'member',
  uses_remaining integer not null default 1 check (uses_remaining >= 0),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  birth_date date,
  branch text,
  phone text,
  location text,
  notes text check (char_length(notes) <= 500),
  photo_url text,
  spouse_id uuid references public.family_members(id) on delete set null,
  father_id uuid references public.family_members(id) on delete set null,
  mother_id uuid references public.family_members(id) on delete set null,
  is_visible boolean not null default true,
  created_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table public.change_requests (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  member_id uuid references public.family_members(id) on delete cascade,
  change_type public.change_kind not null,
  payload jsonb not null,
  submitted_by uuid not null references auth.users(id),
  status public.review_status not null default 'pending',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index family_members_family_idx on public.family_members(family_id);
create index family_members_name_idx on public.family_members(family_id, name);
create index change_requests_review_idx on public.change_requests(family_id, status, created_at);

create or replace function public.current_family_id() returns uuid language sql stable security definer set search_path = public as $$
  select family_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_family_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create or replace function public.set_change_owner() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.family_id := public.current_family_id();
  new.submitted_by := auth.uid();
  return new;
end $$;

create trigger change_owner before insert on public.change_requests for each row execute procedure public.set_change_owner();

create or replace function public.redeem_invitation(invitation_code text) returns jsonb language plpgsql security definer set search_path = public as $$
declare invite public.invitations; result jsonb;
begin
  select * into invite from public.invitations
  where code_hash = encode(digest(upper(trim(invitation_code)), 'sha256'), 'hex')
    and uses_remaining > 0 and (expires_at is null or expires_at > now()) for update;
  if invite.id is null then raise exception 'Invitation code is invalid or expired'; end if;
  insert into public.profiles(id, family_id, display_name, role)
  values (auth.uid(), invite.family_id, 'Invited member', invite.role)
  on conflict (id) do update set family_id = excluded.family_id, role = excluded.role;
  update public.invitations set uses_remaining = uses_remaining - 1 where id = invite.id;
  select jsonb_build_object('family_id', invite.family_id, 'role', invite.role) into result;
  return result;
end $$;

create or replace function public.approve_change_request(request_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare req public.change_requests; item jsonb;
begin
  if not public.is_family_admin() then raise exception 'Admin access required'; end if;
  select * into req from public.change_requests where id = request_id and family_id = public.current_family_id() and status = 'pending' for update;
  if req.id is null then raise exception 'Pending request not found'; end if;
  if req.change_type = 'add' then
    insert into public.family_members (id, family_id, name, alternate_name, birth_date, branch, phone, location, notes, photo_url, spouse_id, father_id, mother_id, created_by)
    values (coalesce((req.payload->>'id')::uuid, gen_random_uuid()), req.family_id, req.payload->>'name', req.payload->>'alternate_name', nullif(req.payload->>'birth_date','')::date, req.payload->>'branch', req.payload->>'phone', req.payload->>'location', req.payload->>'notes', req.payload->>'photo_url', nullif(req.payload->>'spouse_id','')::uuid, nullif(req.payload->>'father_id','')::uuid, nullif(req.payload->>'mother_id','')::uuid, req.submitted_by);
  elsif req.change_type = 'edit' then
    update public.family_members set name = req.payload->>'name', alternate_name = req.payload->>'alternate_name', birth_date = nullif(req.payload->>'birth_date','')::date, branch = req.payload->>'branch', phone = req.payload->>'phone', location = req.payload->>'location', notes = req.payload->>'notes', photo_url = req.payload->>'photo_url', spouse_id = nullif(req.payload->>'spouse_id','')::uuid, father_id = nullif(req.payload->>'father_id','')::uuid, mother_id = nullif(req.payload->>'mother_id','')::uuid, updated_at = now() where id = req.member_id and family_id = req.family_id;
  else
    delete from public.family_members where family_id = req.family_id;
    for item in select * from jsonb_array_elements(req.payload->'members') loop
      insert into public.family_members (id, family_id, name, alternate_name, birth_date, branch, phone, location, notes, photo_url, created_by)
      values ((item->>'id')::uuid, req.family_id, item->>'name', item->>'alternate_name', nullif(item->>'birth_date','')::date, item->>'branch', item->>'phone', item->>'location', item->>'notes', item->>'photo_url', req.submitted_by);
    end loop;
    for item in select * from jsonb_array_elements(req.payload->'members') loop
      update public.family_members set
        spouse_id = nullif(item->>'spouse_id','')::uuid,
        father_id = nullif(item->>'father_id','')::uuid,
        mother_id = nullif(item->>'mother_id','')::uuid
      where id = (item->>'id')::uuid and family_id = req.family_id;
    end loop;
  end if;
  update public.change_requests set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now() where id = req.id;
end $$;

alter table public.families enable row level security;
alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.family_members enable row level security;
alter table public.change_requests enable row level security;

create policy "members read their family" on public.families for select using (id = public.current_family_id());
create policy "users read own profile" on public.profiles for select using (id = auth.uid());
create policy "family reads visible members" on public.family_members for select using (family_id = public.current_family_id() and (is_visible or public.is_family_admin()));
create policy "family submits changes" on public.change_requests for insert with check (family_id = public.current_family_id() and submitted_by = auth.uid());
create policy "submitter or admin reads changes" on public.change_requests for select using (family_id = public.current_family_id() and (submitted_by = auth.uid() or public.is_family_admin()));
create policy "admins update changes" on public.change_requests for update using (family_id = public.current_family_id() and public.is_family_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('family-photos', 'family-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "family uploads photos" on storage.objects for insert to authenticated with check (
  bucket_id = 'family-photos' and (storage.foldername(name))[1] = public.current_family_id()::text
);
create policy "family reads photos" on storage.objects for select to authenticated using (
  bucket_id = 'family-photos' and (storage.foldername(name))[1] = public.current_family_id()::text
);

-- Create the first family, admin profile, and codes after signing in once.
-- Replace YOUR_AUTH_USER_UUID with the UUID from Authentication > Users.
do $$
declare family uuid;
begin
  insert into public.families(name) values ('Rahman Family') returning id into family;
  insert into public.invitations(family_id, code_hash, role, uses_remaining)
  values
    (family, encode(digest('FAMILY2026', 'sha256'), 'hex'), 'member', 200),
    (family, encode(digest('ADMIN2026', 'sha256'), 'hex'), 'admin', 5);
end $$;

grant execute on function public.redeem_invitation(text) to authenticated;
grant execute on function public.approve_change_request(uuid) to authenticated;
