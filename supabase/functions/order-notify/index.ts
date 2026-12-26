import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const record = body?.record || body || {};

    const type = String(record.type || "Order / Enquiry");
    const customerName = String(record.customer_name || record.customerName || "").trim();
    const customerPhone = String(record.customer_phone || record.customerPhone || "").trim();
    const address = String(record.address || "").trim();
    const message = String(record.message || "").trim();
    const total = Number(record.estimated_total ?? record.estimatedTotal ?? 0) || 0;

    if (!message && !customerName) {
      return new Response(
        JSON.stringify({ ok: false, error: "Empty payload" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const lines = [
      `New ${type} — Dhairya Enterprises`,
      customerName ? `Name: ${customerName}` : "",
      customerPhone ? `Phone: ${customerPhone}` : "",
      address ? `Address: ${address}` : "",
      total > 0 ? `Est. Total: Rs ${total}` : "",
      "",
      message
    ].filter((l, i, arr) => l !== "" || (i > 0 && arr[i - 1] !== ""));

    const alertText = lines.join("\n").trim();
    const results: Record<string, unknown> = {};

    // 1. Optional FREE Telegram Bot alert
    const tgToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
    const tgChatId = Deno.env.get("TELEGRAM_CHAT_ID");
    if (tgToken && tgChatId) {
      const tgRes = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: alertText
        })
      });
      results.telegram = tgRes.ok ? "sent" : `error:${tgRes.status}`;
    } else {
      results.telegram = "not_configured";
    }

    // 2. Optional FREE Email alert via Resend
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const notifyEmail = Deno.env.get("NOTIFY_EMAIL") || "dhairyauniform@gmail.com";
    if (resendKey && notifyEmail) {
      const emRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "Dhairya Enterprises <onboarding@resend.dev>",
          to: [notifyEmail],
          subject: `New ${type}${customerName ? ` from ${customerName}` : ""}`,
          text: alertText
        })
      });
      results.email = emRes.ok ? "sent" : `error:${emRes.status}`;
    } else {
      results.email = "not_configured";
    }

    return new Response(
      JSON.stringify({ ok: true, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
