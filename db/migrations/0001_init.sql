-- Windsor-DTW Rides: initial schema for Cloud SQL Postgres.
-- Designed for vanilla Postgres -- no RLS, no Supabase-specific roles.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'booking_status') then
    create type booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
  end if;
  if not exists (select 1 from pg_type where typname = 'direction') then
    create type direction as enum ('to_airport', 'from_airport');
  end if;
end$$;

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------
create table if not exists bookings (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  status            booking_status not null default 'pending',

  direction         direction not null,
  pickup_address    text not null,
  dropoff_address   text not null,
  pickup_at         timestamptz not null,

  quoted_price_cad  numeric(10, 2) not null check (quoted_price_cad >= 0),

  passengers        smallint not null check (passengers between 1 and 8),
  bags              smallint not null default 0 check (bags between 0 and 12),
  flight_number     text,
  notes             text,
  internal_notes    text,

  customer_name     text not null,
  customer_email    text not null,
  customer_phone    text not null
);

create index if not exists bookings_created_at_idx on bookings (created_at desc);
create index if not exists bookings_pickup_at_idx  on bookings (pickup_at);
create index if not exists bookings_status_idx     on bookings (status);
create index if not exists bookings_direction_idx  on bookings (direction);

-- ---------------------------------------------------------------------------
-- Admins (operator login)
-- ---------------------------------------------------------------------------
create table if not exists admins (
  id             uuid primary key default gen_random_uuid(),
  email          text unique not null,
  password_hash  text not null,
  created_at     timestamptz not null default now()
);
