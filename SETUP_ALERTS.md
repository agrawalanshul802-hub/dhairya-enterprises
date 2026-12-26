# Free Instant Order Alerts (Telegram & Email)

The Supabase Edge Function **`order-notify`** is already deployed on project `dhairya-enterprises` (`qqeuquiynxxzexygbsfv`).
Whenever a customer submits an order or bulk enquiry on the website, it automatically saves to Supabase **and** triggers `order-notify`.

## Option A — 100% Free Telegram Phone Alert (2 Minutes)
1. Open Telegram, search **`@BotFather`**, send `/newbot`, and copy the **Bot Token**.
2. Search your new bot on Telegram and press **Start** (send any message like `hi`).
3. Open `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` in your browser and copy your numeric **`chat.id`**.
4. In **Supabase Dashboard → Edge Functions → Secrets** (project `dhairya-enterprises`), add:
   - `TELEGRAM_BOT_TOKEN` = your bot token
   - `TELEGRAM_CHAT_ID` = your chat id

## Option B — Free Email Alert (Resend — 3,000 emails/month free)
1. Create a free account at [resend.com](https://resend.com) and create an API key.
2. In **Supabase Dashboard → Edge Functions → Secrets**, add:
   - `RESEND_API_KEY` = your Resend API key
   - `NOTIFY_EMAIL` = `dhairyauniform@gmail.com`

Once either secret is saved, alerts start arriving automatically — **₹0/month, no redeploy needed.**
