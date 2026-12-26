# Move to Free Hosting (Cloudflare Pages — Unlimited Bandwidth)

Your code is already on GitHub:
`https://github.com/agrawalanshul802-hub/dhairya-enterprises`

## Setup Cloudflare Pages (2 Minutes, ₹0/month)
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select repository **`dhairya-enterprises`** (branch: `main`).
3. Build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**.
   - Main site: `https://dhairya-enterprises.pages.dev`
   - Owner Panel: `https://dhairya-enterprises.pages.dev/owner`
   - Routing (`public/_redirects`) is already configured!

## When You Buy Your `.in` Domain
1. Open your Cloudflare Pages project → **Custom domains → Set up a custom domain**.
2. Enter your `.in` domain (e.g. `dhairyaenterprises.in`).
3. Update nameservers or CNAME as shown — **free SSL activates automatically**.

*(Alternative: `vercel.json` is also ready in this repo if you ever want to deploy on [vercel.com/new](https://vercel.com/new).)*
