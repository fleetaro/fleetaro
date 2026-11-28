-- Fleetaro initial schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New query)

-- Enable UUID extension (usually already enabled)
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'rider' check (role in ('rider', 'driver', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', null),
    coalesce(new.raw_user_meta_data->>'role', 'rider')
  );
  -- Also create empty wallet
  insert into public.wallets (user_id, balance, currency)
  values (new.id, 0, 'NGN');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- WALLETS
-- ============================================================
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  balance numeric(12, 2) not null default 0 check (balance >= 0),
  currency text not null default 'NGN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- RIDES
-- ============================================================
create table if not exists public.rides (
  id uuid primary key default gen_random_uuid(),
  rider_id uuid not null references public.profiles (id) on delete cascade,
  driver_id uuid references public.profiles (id) on delete set null,
  vehicle_type text not null check (vehicle_type in ('bike', 'keke', 'car', 'bus')),
  status text not null default 'pending'
    check (status in (
      'pending', 'accepted', 'arriving', 'in_progress',
      'completed', 'cancelled', 'disputed'
    )),
  pickup_lat double precision not null,
  pickup_lng double precision not null,
  pickup_address text,
  drop_lat double precision not null,
  drop_lng double precision not null,
  drop_address text,
  distance_km numeric(8, 2),
  price numeric(12, 2),
  commission numeric(12, 2),
  driver_earnings numeric(12, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rides_rider_id_idx on public.rides (rider_id);
create index if not exists rides_driver_id_idx on public.rides (driver_id);
create index if not exists rides_status_idx on public.rides (status);

-- ============================================================
-- CARGO ORDERS
-- ============================================================
create table if not exists public.cargo_orders (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  driver_id uuid references public.profiles (id) on delete set null,
  vehicle_type text not null check (vehicle_type in ('bike', 'keke', 'car', 'van', 'truck')),
  status text not null default 'pending'
    check (status in (
      'pending', 'accepted', 'picked_up', 'in_transit',
      'delivered', 'completed', 'cancelled', 'disputed'
    )),
  pickup_lat double precision not null,
  pickup_lng double precision not null,
  pickup_address text,
  drop_lat double precision not null,
  drop_lng double precision not null,
  drop_address text,
  weight_kg numeric(8, 2),
  distance_km numeric(8, 2),
  price numeric(12, 2),
  commission numeric(12, 2),
  driver_earnings numeric(12, 2),
  delivery_code text, -- 4-digit code for escrow release
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cargo_orders_sender_id_idx on public.cargo_orders (sender_id);
create index if not exists cargo_orders_driver_id_idx on public.cargo_orders (driver_id);
create index if not exists cargo_orders_status_idx on public.cargo_orders (status);

-- ============================================================
-- UPDATED_AT helper
-- ============================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger wallets_updated_at
  before update on public.wallets
  for each row execute procedure public.set_updated_at();

create trigger rides_updated_at
  before update on public.rides
  for each row execute procedure public.set_updated_at();

create trigger cargo_orders_updated_at
  before update on public.cargo_orders
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.rides enable row level security;
alter table public.cargo_orders enable row level security;

-- Profiles: users can read/update their own
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Drivers can see other profiles lightly (for job matching) – optional, keep simple
create policy "Authenticated users can view profiles"
  on public.profiles for select
  to authenticated
  using (true);

-- Wallets: only owner
create policy "Users can view own wallet"
  on public.wallets for select
  using (auth.uid() = user_id);

create policy "Users can update own wallet"
  on public.wallets for update
  using (auth.uid() = user_id);

-- Rides
create policy "Riders can view own rides"
  on public.rides for select
  using (auth.uid() = rider_id or auth.uid() = driver_id);

create policy "Riders can create rides"
  on public.rides for insert
  with check (auth.uid() = rider_id);

create policy "Participants can update rides"
  on public.rides for update
  using (auth.uid() = rider_id or auth.uid() = driver_id);

-- Cargo
create policy "Senders/drivers can view cargo"
  on public.cargo_orders for select
  using (auth.uid() = sender_id or auth.uid() = driver_id);

create policy "Senders can create cargo"
  on public.cargo_orders for insert
  with check (auth.uid() = sender_id);

create policy "Participants can update cargo"
  on public.cargo_orders for update
  using (auth.uid() = sender_id or auth.uid() = driver_id);

-- Allow drivers to see pending jobs (status = pending, no driver yet)
create policy "Drivers can view pending rides"
  on public.rides for select
  to authenticated
  using (status = 'pending' and driver_id is null);

create policy "Drivers can view pending cargo"
  on public.cargo_orders for select
  to authenticated
  using (status = 'pending' and driver_id is null);
