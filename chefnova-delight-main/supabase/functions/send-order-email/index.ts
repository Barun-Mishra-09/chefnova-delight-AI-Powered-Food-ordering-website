import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { to, name, orderId, items, total, address, subtotal, deliveryFee, tax, discount, paymentMethod, restaurantName } = await req.json();

    const isCod = (paymentMethod || "").toLowerCase().includes("cod");
    const paymentLabel = isCod ? "Amount Due (Pay on Delivery)" : "Total Paid";
    const paymentBadge = isCod
      ? '<div style="display:inline-block;background:#FEF3C7;color:#92400E;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:600;margin-top:8px">💵 Cash on Delivery</div>'
      : '<div style="display:inline-block;background:#D1FAE5;color:#065F46;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:600;margin-top:8px">✓ Payment Confirmed</div>';

    const itemsHtml = items.map((i: any) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #f0f0f0">
          <div style="font-weight:600;color:#1a1a1a;font-size:14px">${i.name}</div>
          <div style="color:#888;font-size:12px;margin-top:2px">Qty: ${i.quantity} × Rs ${i.price}</div>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600;color:#1a1a1a">Rs ${i.price * i.quantity}</td>
      </tr>`).join("");

    const dateStr = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif">
  <div style="max-width:600px;margin:20px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08)">
    <div style="background:linear-gradient(135deg,#FF6B35 0%,#FFD700 100%);padding:40px 30px;text-align:center">
      <div style="display:inline-block;background:rgba(255,255,255,0.2);border-radius:50%;width:70px;height:70px;line-height:70px;font-size:36px;margin-bottom:12px">✓</div>
      <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700">Order Placed!</h1>
      <p style="margin:8px 0 0;color:rgba(255,255,255,0.95);font-size:15px">Thank you for choosing ChefNova</p>
      ${paymentBadge}
    </div>
    <div style="padding:32px 30px">
      <p style="margin:0 0 8px;color:#1a1a1a;font-size:18px;font-weight:600">Hi ${name}! 👋</p>
      <p style="margin:0 0 24px;color:#666;font-size:14px;line-height:1.6">${isCod ? "Your order has been placed successfully. Please keep the exact amount ready for the delivery partner." : "Your delicious food is being prepared with love. We will notify you when it is on the way."}</p>
      <div style="background:#FFF8F3;border-left:4px solid #FF6B35;padding:16px 20px;border-radius:8px;margin-bottom:24px">
        <div style="color:#888;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;font-weight:600">Order ID</div>
        <div style="color:#FF6B35;font-size:18px;font-weight:700;margin-top:2px">${orderId}</div>
        ${restaurantName ? `<div style="color:#666;font-size:13px;margin-top:6px">From: <strong>${restaurantName}</strong></div>` : ""}
        <div style="color:#888;font-size:12px;margin-top:6px">Placed on ${dateStr}</div>
      </div>
      <h3 style="margin:0 0 12px;color:#1a1a1a;font-size:15px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">Order Details (${items.length} ${items.length > 1 ? "items" : "item"})</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px">${itemsHtml}</table>
      <div style="background:#FAFAFA;border-radius:12px;padding:20px;margin-bottom:24px">
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:6px 0;color:#666;font-size:13px">Subtotal</td><td style="padding:6px 0;text-align:right;color:#1a1a1a;font-size:13px">Rs ${subtotal || total}</td></tr>
          ${deliveryFee ? `<tr><td style="padding:6px 0;color:#666;font-size:13px">Delivery Fee</td><td style="padding:6px 0;text-align:right;color:#1a1a1a;font-size:13px">Rs ${deliveryFee}</td></tr>` : ""}
          ${tax ? `<tr><td style="padding:6px 0;color:#666;font-size:13px">Taxes & Fees</td><td style="padding:6px 0;text-align:right;color:#1a1a1a;font-size:13px">Rs ${tax}</td></tr>` : ""}
          ${discount ? `<tr><td style="padding:6px 0;color:#22c55e;font-size:13px">Discount</td><td style="padding:6px 0;text-align:right;color:#22c55e;font-size:13px">- Rs ${discount}</td></tr>` : ""}
          <tr><td colspan="2" style="border-top:2px dashed #e5e5e5;padding-top:4px"></td></tr>
          <tr><td style="padding:10px 0 0;font-weight:700;color:#1a1a1a;font-size:16px">${paymentLabel}</td><td style="padding:10px 0 0;text-align:right;font-weight:700;color:#FF6B35;font-size:20px">Rs ${total}</td></tr>
        </table>
      </div>
      <div style="background:#F0F9FF;border-radius:12px;padding:16px 20px;margin-bottom:24px">
        <div style="color:#888;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;font-weight:600;margin-bottom:6px">📍 Delivery Address</div>
        <div style="color:#1a1a1a;font-size:14px;line-height:1.5">${address}</div>
      </div>
      <div style="text-align:center;padding:16px;background:linear-gradient(135deg,#FFF8F3,#FFFBF0);border-radius:12px;margin-bottom:24px">
        <div style="font-size:32px;margin-bottom:4px">🛵</div>
        <div style="color:#666;font-size:13px">Estimated Delivery</div>
        <div style="color:#FF6B35;font-size:20px;font-weight:700;margin-top:4px">30-40 minutes</div>
      </div>
      <div style="text-align:center;padding:20px 0;border-top:1px solid #f0f0f0">
        <p style="margin:0 0 8px;color:#666;font-size:13px">Need help?</p>
        <p style="margin:0;color:#888;font-size:12px">Contact support@chefnova.com</p>
      </div>
    </div>
    <div style="background:#1a1a1a;padding:24px 30px;text-align:center">
      <div style="color:#ffffff;font-size:20px;font-weight:700;margin-bottom:4px">ChefNova</div>
      <div style="color:#888;font-size:11px">Premium Food, Delivered</div>
      <div style="color:#555;font-size:10px;margin-top:12px">© 2026 ChefNova. All rights reserved.</div>
    </div>
  </div>
</body></html>`;

    const RESEND_KEY = Deno.env.get("RESEND_API_KEY");
    const FROM = Deno.env.get("FROM_EMAIL") || "onboarding@resend.dev";

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": "Bearer " + RESEND_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "ChefNova <" + FROM + ">",
        to: [to],
        subject: (isCod ? "Order Placed - " : "Order Confirmed - ") + orderId,
        html,
      }),
    });

    const data = await r.json();
    if (!r.ok) throw new Error(data.message || "Email failed");

    return new Response(JSON.stringify({ success: true, id: data.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
