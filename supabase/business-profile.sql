-- YES BUSINESS AI: business profile fields
-- Run once in Supabase Dashboard > SQL Editor.
-- Existing profiles table and owner-only RLS policies are retained.
alter table public.profiles
  add column if not exists business_name text,
  add column if not exists industry text,
  add column if not exists country text,
  add column if not exists phone text,
  add column if not exists preferred_language text not null default 'fr',
  add column if not exists updated_at timestamptz not null default now();

-- Keep language values constrained to the three supported interface languages.
alter table public.profiles
  drop constraint if exists profiles_preferred_language_check;
alter table public.profiles
  add constraint profiles_preferred_language_check
  check (preferred_language in ('fr', 'bm', 'en'));

-- Ensure authenticated users can update only their own profile.
-- The existing SELECT / INSERT / UPDATE policies remain in place.
