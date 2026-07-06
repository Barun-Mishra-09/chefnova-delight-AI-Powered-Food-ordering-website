const KEY = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
const URL = "https://api.groq.com/openai/v1/chat/completions";

export type GroqMsg = { role: "system" | "user" | "assistant"; content: string };

export async function chatWithNova(messages: GroqMsg[], context: Record<string, any> = {}): Promise<string> {
  const systemPrompt = `You are Nova, the AI food assistant for ChefNova — a premium food delivery & dine-in app in India. Be warm, concise (max 80 words), use emojis tastefully. Help users discover dishes, track orders, find deals & restaurants nearby.
Context: User=${context.user ?? "guest"}, City=${context.city ?? "Bangalore"}, Weather=${context.weather ?? "—"}, CartItems=${context.cartItems ?? 0}.`;

  if (!KEY) return fallbackReply(messages[messages.length - 1]?.content ?? "");

  try {
    const r = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        max_tokens: 220, temperature: 0.7,
      }),
    });
    const j = await r.json();
    return j.choices?.[0]?.message?.content ?? fallbackReply(messages[messages.length - 1]?.content ?? "");
  } catch { return fallbackReply(messages[messages.length - 1]?.content ?? ""); }
}

function fallbackReply(q: string): string {
  const s = q.toLowerCase();
  if (s.includes("biryani")) return "🍗 Try the Hyderabadi Chicken Biryani at Spice Garden — it's our #1 bestseller! Want me to add it to your cart?";
  if (s.includes("track") || s.includes("order")) return "📦 Head to Orders → tap your latest order to see live tracking with our delivery partner!";
  if (s.includes("deal") || s.includes("offer") || s.includes("coupon")) return "🎟️ WELCOME50 gets you 50% off your first order. FLAT100 saves ₹100 above ₹500. FREEDEL = free delivery anywhere!";
  if (s.includes("recommend") || s.includes("suggest")) return "👨‍🍳 Based on what's hot right now: Butter Chicken at Spice Garden, Margherita at Pizza Paradise, or Masala Dosa at Dosa Corner. What's your mood?";
  return "I'm here to help! Ask me to recommend a dish, find deals, or track your order 🍕";
}
