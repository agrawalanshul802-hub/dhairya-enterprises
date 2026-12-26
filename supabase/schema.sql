-- =========================================================
-- Dhairya Enterprises — Full-Stack Database Schema (Supabase)
-- Paste this into: Supabase Dashboard -> SQL Editor -> Run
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
-- Public visitors can READ catalogue & SUBMIT leads/orders.
-- Only authenticated Owner (logged in via Supabase Auth) can edit.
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
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Orders / Leads policies
drop policy if exists "Public submit orders_leads" on public.orders_leads;
create policy "Public submit orders_leads"
  on public.orders_leads for insert
  with check (true);

drop policy if exists "Owner read manage orders_leads" on public.orders_leads;
create policy "Owner read manage orders_leads"
  on public.orders_leads for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Settings policies
drop policy if exists "Public read settings" on public.settings;
create policy "Public read settings"
  on public.settings for select
  using (true);

drop policy if exists "Owner update settings" on public.settings;
create policy "Owner update settings"
  on public.settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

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
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

drop policy if exists "Owner delete product images" on storage.objects;
create policy "Owner delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');

-- =========================================================
-- Seed initial Dhairya Enterprises catalogue
-- =========================================================
insert into public.products (id, name, category, section, price, from_price, description, moq, img_idx, in_stock)
values
  ('p1', 'Ready Made Curtain', 'Home', 'furnishing', 499, 0, 'Ready-to-hang window and door curtains available in multiple prints and lengths.', 'Wholesale rate available on 10+ pieces. Delivery all over India.', 0, true),
  ('p2', 'Bedsheet', 'Home', 'furnishing', 699, 0, 'Soft breathable cotton-blend bedsheets with matching pillow covers.', 'Special pricing for hotels, PGs & bulk orders.', 1, true),
  ('p3', 'Bedcover', 'Home', 'furnishing', 0, 799, 'Quilted & decorative bedcovers for everyday elegance and festive gifting.', 'Multiple colours available — enquire on WhatsApp for latest designs.', 1, true),
  ('p4', 'Cushion Cover', 'Home', 'furnishing', 199, 0, 'Decorative cushion covers with smooth zipper finish for living rooms and sofas.', 'Sets of 5 & wholesale bundles available on WhatsApp.', 2, true),
  ('p5', 'Doormat', 'Home', 'furnishing', 149, 0, 'Durable anti-slip entrance doormats suited for homes, shops and offices.', 'Wholesale cartons available for retailers.', 3, true),
  ('p6', 'Bathmat', 'Home', 'furnishing', 249, 0, 'Quick-dry absorbent bathroom mats with comfortable soft texture.', 'Ask on WhatsApp for hotel & bulk quantities.', 4, true),
  ('p7', 'Sofa & Sofa cum Bed', 'Furniture', 'furnishing', 0, 0, 'Custom-built sofas and space-saving sofa cum beds with choice of fabric.', 'Price depends on size and fabric — request a WhatsApp quote.', 5, true),
  ('p8', 'Sofa Repairing', 'Furniture', 'furnishing', 0, 0, 'Complete re-upholstery, foam replacement and fabric refresh for old sofas.', 'Send a photo of your sofa on WhatsApp for an instant estimate.', 6, true),
  ('p9', 'Curtain Fabrics & Blinds', 'Home', 'furnishing', 0, 0, 'Cut-to-length curtain fabrics, wooden, roller & zebra blinds for homes and offices.', 'Custom measurements supported — enquire on WhatsApp.', 7, true),
  ('p10', 'Mattresses', 'Furniture', 'furnishing', 0, 0, 'Orthopedic, foam and coir mattresses in single, double and custom sizes.', 'Pan-India & Mumbai delivery arranged.', 8, true),
  ('p11', 'Cotton Mattresses', 'Furniture', 'furnishing', 0, 0, 'Traditional soft cotton mattresses (gaddi) ideal for homes, hostels and events.', 'Wholesale bulk orders welcome.', 8, true),
  ('p12', 'Carpet', 'Home', 'furnishing', 0, 0, 'Room carpets, hall runners and festive flooring mats in varied patterns.', 'Per sq. ft. & roll rates available for events and bulk buyers.', 9, true),
  ('p13', 'Mandap Clothes', 'Events', 'events', 0, 0, 'Full range of wedding mandap cloth, backdrops, drapes and stage fabrics.', 'Wholesale event-planner rates on roll & bulk orders.', 10, true),
  ('p14', 'Decoration Items', 'Events', 'events', 0, 0, 'Wedding, stage, home and festive decoration essentials ready for bulk dispatch.', 'Delivery all over India for decorators & retailers.', 10, true),
  ('p15', 'Electric Decoration', 'Events', 'events', 0, 0, 'Festive lighting, decorative string lights and event electric decor essentials.', 'Bulk Diwali, wedding & function orders welcome.', 11, true),
  ('p16', 'All Kind of Uniforms', 'Uniforms', 'events', 0, 0, 'School, hotel, chef, hospital, security and corporate uniforms stitched to order.', 'Custom logo/colour orders accepted for 20+ sets.', 12, true),
  ('p17', 'New Mobiles & Accessories', 'Mobiles', 'tech', 0, 6999, 'Latest 4G/5G smartphones and accessories at Krishna Enterprises (Lohar Chawl).', 'Ask for today''s counter price on WhatsApp (98923 31703).', 13, true),
  ('p18', 'Phone Accessories', 'Accessories', 'tech', 0, 99, 'Tempered glass, fast chargers, cables, covers, earphones and power banks.', 'Retail & bulk counter supply at Lohar Chawl.', 14, true),
  ('p19', 'Laptop Accessories & Computers', 'Computers', 'tech', 0, 299, 'Desktop PCs, chargers, keyboards, mice, laptop bags and office supplies.', 'Custom config quotes on WhatsApp.', 15, true),
  ('p20', 'Mobile Repairing & Recharge', 'Services', 'tech', 0, 299, 'All types of mobile repairing & servicing, prepaid/postpaid recharge & money transfer.', 'Walk in at 34 Kitchen Garden Lane (Lohar Chawl) or WhatsApp.', 13, true)
on conflict (id) do nothing;
