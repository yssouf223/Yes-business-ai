-- YES BUSINESS AI: profile, private campaign history and generated AI content
alter table public.profiles
  add column if not exists business_name text,
  add column if not exists industry text,
  add column if not exists country text,
  add column if not exists phone text,
  add column if not exists preferred_language text not null default 'fr',
  add column if not exists updated_at timestamptz not null default now();

alter table public.profiles
  drop constraint if exists profiles_preferred_language_check;
alter table public.profiles
  add constraint profiles_preferred_language_check
  check (preferred_language in ('fr', 'bm', 'en'));

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  content_type text not null,
  business_name text,
  brief text not null,
  generated_content text,
  created_at timestamptz not null default now()
);
alter table public.campaigns add column if not exists generated_content text;
alter table public.campaigns enable row level security;
revoke all on table public.campaigns from anon, authenticated;
grant select, insert, delete on table public.campaigns to authenticated;

drop policy if exists "Users can view their own campaigns" on public.campaigns;
create policy "Users can view their own campaigns" on public.campaigns
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can create their own campaigns" on public.campaigns;
create policy "Users can create their own campaigns" on public.campaigns
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete their own campaigns" on public.campaigns;
create policy "Users can delete their own campaigns" on public.campaigns
  for delete to authenticated using ((select auth.uid()) = user_id);
create index if not exists campaigns_user_created_idx on public.campaigns (user_id, created_at desc);
