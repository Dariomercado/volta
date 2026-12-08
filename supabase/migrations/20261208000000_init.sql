-- VOLTA · schema v1 (Supabase)
-- Ejecutar en el SQL Editor del proyecto.
-- Auth vive en auth.users; el resto son tablas propias con RLS.

create extension if not exists pgcrypto;

-- ============ profiles (1:1 con auth.users) ============
create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  nombre     text,
  telefono   text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nombre)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nombre', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ addresses ============
create table if not exists public.addresses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  calle         text not null,
  cp            text not null,
  ciudad        text not null,
  provincia     text,
  predeterminada boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses (user_id);

-- ============ stock ============
-- product_id = id de src/config/products.js ('dunk-aqua', ...)
create table if not exists public.stock (
  product_id text not null,
  size       numeric(3, 1) not null,
  qty        integer not null default 0 check (qty >= 0),
  primary key (product_id, size)
);

-- ============ orders ============
create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  estado           text not null default 'pendiente'
                   check (estado in ('pendiente', 'pagado', 'enviado', 'entregado', 'cancelado')),
  subtotal         integer not null,
  envio            integer not null default 0,
  total            integer not null,
  mp_preference_id text,
  mp_payment_id    text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_pref_idx on public.orders (mp_preference_id);

create table if not exists public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  product_id text not null,
  size       numeric(3, 1) not null,
  qty        integer not null check (qty > 0),
  unit_price integer not null
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- ============ RLS ============
alter table public.profiles    enable row level security;
alter table public.addresses   enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.stock       enable row level security;

-- profiles: cada usuario ve y edita el suyo
drop policy if exists own_profile_read on public.profiles;
create policy own_profile_read on public.profiles
  for select using (auth.uid() = id);

drop policy if exists own_profile_update on public.profiles;
create policy own_profile_update on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- addresses: CRUD solo de las propias
drop policy if exists own_addresses on public.addresses;
create policy own_addresses on public.addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- orders: lectura propia. La creación va por service role (serverless de Mercado Pago)
drop policy if exists own_orders_read on public.orders;
create policy own_orders_read on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists own_order_items_read on public.order_items;
create policy own_order_items_read on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- stock: lectura pública (el catálogo la necesita sin sesión)
drop policy if exists stock_public_read on public.stock;
create policy stock_public_read on public.stock
  for select using (true);

-- handle_new_user es sólo para el trigger: nadie debe poder llamarla por RPC
revoke execute on function public.handle_new_user() from anon, authenticated, public;
