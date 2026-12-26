# Dhairya Enterprises — Full-Stack Setup Guide (Supabase + Excel Export)

## 1. Can you use Excel for data?
- **Local Excel (`.xlsx`)** is **not** safe or practical as a live online database because customers across India can't read/write a file on your laptop.
- **Best setup:** Use **Supabase (PostgreSQL)** as the live cloud database (free tier, fast, secure Owner login, photo uploads) **AND** use the **1-click Excel (`.csv`) Export** buttons inside the Owner Panel whenever you want your Products or Orders/Leads inside Microsoft Excel or Google Sheets.

## 2. Create Free Supabase Backend (5 Minutes)
1. Go to [https://supabase.com](https://supabase.com) and create a free account + new project (e.g., `dhairya-enterprises`, region: `Mumbai (ap-south-1)`).
2. Open **SQL Editor** → paste the entire contents of `supabase/schema.sql` → click **Run**.
   - This creates the `products`, `orders_leads`, and `settings` tables, the `product-images` photo bucket, security rules (RLS), and seeds all 20 initial items.
3. Open **Authentication → Users → Add user** and create your Owner email + strong password (e.g., `dhairyauniform@gmail.com`).
4. Open **Project Settings → API** and copy:
   - **Project URL**
   - **anon public key**
5. Paste both values into `supabase-config.js`.

## 3. Host Live for Free (Vercel / Netlify)
- Upload this folder (`index.html`, `style.css`, `script.js`, `images.js`, `supabase-config.js`) to **Netlify Drop** or **Vercel** via GitHub.
- Optional: connect a custom domain like `dhairyaenterprises.in`.

## 4. Excel Export Anytime
Inside **Owner Panel → Settings & Backup**:
- Click **Export Products (Excel CSV)** — opens cleanly in Excel with Hindi & `₹` support (UTF-8 BOM).
- Click **Export Orders & Leads (Excel CSV)** — keeps a spreadsheet record of every WhatsApp order and bulk enquiry.
