-- =========================================================
-- Dhairya Enterprises — Live Database Schema (Supabase)
-- Categories-only start (Owner adds real products via #owner)
-- =========================================================

-- 1. Products table
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  section text not null check (section in ('furnishing', 'events', 'tech')),
  price integer not null default 0,
  from_price integer not null default 0,
  description text default '',
  moq text default '',
  variants jsonb default '[]'::jsonb,
  variant_label text default '',
  image_url text default '',
  img_idx integer default 0,
  in_stock boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Orders & Leads table (WhatsApp orders, enquiries, bulk quotes)
create table if not exists public.orders_leads (
  id bigserial primary key,
  type text not null,
  customer_name text default '',
  customer_phone text default '',
  address text default '',
  message text not null,
  estimated_total integer default 0,
  status text not null default 'New' check (status in ('New', 'Confirmed', 'Dispatched', 'Closed')),
  created_at timestamptz not null default now()
);

-- 3. Store Settings table (single row id = 1)
create table if not exists public.settings (
  id integer primary key check (id = 1),
  brand_name text not null default 'Dhairya Enterprises',
  phone text not null default '919819363079',
  tech_phone text not null default '919892331703',
  email text not null default 'dhairyauniform@gmail.com',
  address text not null default 'B-432 Ground Floor, Mangaldas Market, Bldg. No. 6, Mumbai 400002',
  updated_at timestamptz not null default now()
);

insert into public.settings (id)
values (1)
on conflict (id) do nothing;

-- =========================================================
-- Row Level Security (RLS)
-- Public visitors can READ catalogue & SUBMIT orders/enquiries.
-- Only authenticated Owner (Supabase Auth) can manage data.
-- =========================================================
alter table public.products enable row level security;
alter table public.orders_leads enable row level security;
alter table public.settings enable row level security;

-- Products policies
drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  using (true);

drop policy if exists "Owner manage products" on public.products;
create policy "Owner manage products"
  on public.products for all
  using ((select auth.role()) = 'authenticated')
  with check ((select auth.role()) = 'authenticated');

-- Orders / Leads policies
drop policy if exists "Public submit orders_leads" on public.orders_leads;
create policy "Public submit orders_leads"
  on public.orders_leads for insert
  with check (true);

drop policy if exists "Owner read manage orders_leads" on public.orders_leads;
create policy "Owner read manage orders_leads"
  on public.orders_leads for all
  using ((select auth.role()) = 'authenticated')
  with check ((select auth.role()) = 'authenticated');

-- Settings policies
drop policy if exists "Public read settings" on public.settings;
create policy "Public read settings"
  on public.settings for select
  using (true);

drop policy if exists "Owner update settings" on public.settings;
create policy "Owner update settings"
  on public.settings for all
  using ((select auth.role()) = 'authenticated')
  with check ((select auth.role()) = 'authenticated');

-- =========================================================
-- Storage bucket for uploaded product photos
-- =========================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public view product images" on storage.objects;
create policy "Public view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Owner upload product images" on storage.objects;
create policy "Owner upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and (select auth.role()) = 'authenticated');

drop policy if exists "Owner update product images" on storage.objects;
create policy "Owner update product images"
  on storage.objects for update
  using (bucket_id = 'product-images' and (select auth.role()) = 'authenticated');

drop policy if exists "Owner delete product images" on storage.objects;
create policy "Owner delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and (select auth.role()) = 'authenticated');
