-- YES BUSINESS AI: billing foundation for future subscriptions.
-- Run in Supabase SQL Editor only after reviewing the project schema.
-- This migration stores subscription metadata only; it does not process payments.

create table if not exists public.billing_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  price_amount integer not null default 0 check (price_amount >= 0),
  currency text not null default 'XOF',
  interval text not null default 'month' check (interval in ('month','year','lifetime')),
  features jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.billing_plans (code, name, price_amount, currency, interval, features)
values
  ('free', 'Gratuit', 0, 'XOF', 'month', '{"tier":"free"}'::jsonb),
  ('vip', 'VIP', 2500, 'XOF', 'month', '{"tier":"vip"}'::jsonb),
  ('premium', 'Premium', 5000, 'XOF', 'month', '{"tier":"premium"}'::jsonb),
  ('pro', 'Pro', 10000, 'XOF', 'month', '{"tier":"pro"}'::jsonb)
on conflict (code) do nothing;

create table if not exists public.user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.billing_plans(id),
  status text not null default 'inactive'
    check (status in ('inactive','pending','active','past_due','cancelled','expired')),
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_subscriptions_user_idx
  on public.user_subscriptions (user_id, created_at desc);
create index if not exists user_subscriptions_status_idx
  on public.user_subscriptions (status, current_period_end);

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid references public.user_subscriptions(id) on delete set null,
  provider text not null,
  provider_reference text unique,
  amount integer not null check (amount >= 0),
  currency text not null default 'XOF',
  status text not null default 'pending'
    check (status in ('pending','succeeded','failed','refunded','cancelled')),
  checkout_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists payment_transactions_user_idx
  on public.payment_transactions (user_id, created_at desc);

alter table public.billing_plans enable row level security;
alter table public.user_subscriptions enable row level security;
alter table public.payment_transactions enable row level security;

grant select on public.billing_plans to anon, authenticated;
grant select on public.user_subscriptions to authenticated;
grant select on public.payment_transactions to authenticated;

drop policy if exists "Anyone can read active billing plans" on public.billing_plans;
create policy "Anyone can read active billing plans"
  on public.billing_plans for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Users can read own subscriptions" on public.user_subscriptions;
create policy "Users can read own subscriptions"
  on public.user_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read own payment transactions" on public.payment_transactions;
create policy "Users can read own payment transactions"
  on public.payment_transactions for select to authenticated
  using ((select auth.uid()) = user_id);

-- No client-side insert/update policies are created. Subscription status and
-- payment outcomes must be written only by a trusted server-side webhook using
-- a secret server credential. Never expose that credential in the browser.
