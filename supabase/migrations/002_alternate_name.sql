-- Run this only if the original Kinfolk schema has already been installed.
alter table public.family_members add column if not exists alternate_name text;
