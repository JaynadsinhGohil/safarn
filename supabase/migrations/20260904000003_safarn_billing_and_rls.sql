-- Safarn Billing, Notification Insert RLS, and Traveler Onboarding Preferences

--------------------------------------------------------------------------------
-- NOTIFICATIONS INSERT POLICY
--------------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'notifications'
      and policyname = 'Users insert own notifications'
  ) then
    create policy "Users insert own notifications"
      on public.notifications
      for insert
      with check (user_id = auth.uid());
  end if;
end $$;

--------------------------------------------------------------------------------
-- EXTEND USER PREFERENCES WITH ONBOARDING PREFERENCES
--------------------------------------------------------------------------------
alter table public.user_preferences
  add column if not exists travel_style text,
  add column if not exists companion_type text,
  add column if not exists budget_tier text,
  add column if not exists updated_at timestamp with time zone default timezone('utc'::text, now()) not null;

--------------------------------------------------------------------------------
-- SUBSCRIPTIONS (Safarn Pro Billing & Plan Tracking)
--------------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  plan_id text not null default 'explorer' check (plan_id in ('explorer', 'pro')),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
  status text not null default 'active' check (status in ('active', 'trialing', 'past_due', 'canceled', 'pending_checkout')),
  provider text check (provider in ('razorpay', 'stripe')),
  provider_customer_id text,
  provider_subscription_id text,
  amount_inr integer not null default 0,
  currency text not null default 'INR',
  current_period_end timestamp with time zone,
  cancel_at_period_end boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.subscriptions enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'subscriptions'
      and policyname = 'Users view own subscription'
  ) then
    create policy "Users view own subscription"
      on public.subscriptions
      for select
      using (user_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'subscriptions'
      and policyname = 'Users insert own subscription'
  ) then
    create policy "Users insert own subscription"
      on public.subscriptions
      for insert
      with check (user_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'subscriptions'
      and policyname = 'Users update own subscription'
  ) then
    create policy "Users update own subscription"
      on public.subscriptions
      for update
      using (user_id = auth.uid());
  end if;
end $$;

create index if not exists idx_subscriptions_user_id on public.subscriptions(user_id);
