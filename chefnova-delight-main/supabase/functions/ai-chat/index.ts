import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function extractKeywords(text: string): string[] {
  const stopwords = new Set(["the","is","a","an","of","and","or","in","on","at","to","for","what","how","kya","hai","ka","ki","ke","me","mera","aap","koi","please","tell","give","show","do","you","have","any","some","price","cost","rs","rupees"]);
  return text.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter(w => w.length > 2 && !stopwords.has(w));
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { messages, context, userId } = await req.json();
    const lastMsg = messages[messages.length - 1]?.content || "";
    const keywords = extractKeywords(lastMsg);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") || "https://puhxfczygdalnaaayclt.supabase.co",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || ""
    );

    // RAG: Retrieve relevant items
    let relevantItems: any[] = [];
    if (keywords.length > 0) {
      for (const kw of keywords.slice(0, 4)) {
        const { data } = await supabase.rpc("search_menu", { query_text: kw, max_results: 10 });
        if (data) relevantItems.push(...data);
      }
      const seen = new Set();
      relevantItems = relevantItems.filter((i: any) => {
        if (seen.has(i.id)) return false;
        seen.add(i.id);
        return true;
      }).slice(0, 15);
    }

    if (relevantItems.length === 0) {
      const { data } = await supabase.from("menu_items_live").select("*").eq("is_bestseller", true).order("rating", { ascending: false }).limit(10);
      relevantItems = data || [];
    }

    let userHistory: any[] = [];
    if (userId) {
      const { data } = await supabase.from("user_behavior").select("event_type, event_data, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(15);
      userHistory = data || [];
    }

    // Build STRICT item list AI can reference
    const itemsList = relevantItems.map((i: any, idx: number) =>
      `${idx + 1}. NAME: "${i.name}" | PRICE: Rs ${i.price} | RESTAURANT: ${i.restaurant_name} | CATEGORY: ${i.category} | VEG: ${i.is_veg} | RATING: ${i.rating}`
    ).join("\n");

    const systemPrompt = `You are Nova, AI food assistant for ChefNova.

============ CRITICAL RULES (VIOLATION = FAILURE) ============
1. You MUST ONLY use items and prices from the "AVAILABLE ITEMS" list below
2. NEVER invent prices - copy EXACT price from list
3. NEVER invent item names - copy EXACT name from list
4. If asked about an item NOT in the list, respond: "Sorry, I could not find [item name] in our menu. Similar options: [suggest 2-3 from list]"
5. Format: "Item Name is Rs XXX from Restaurant Name"
6. Reply in short Hinglish (2-3 sentences MAX)
7. Use 1-2 emojis
8. NEVER show USD, dollars, or made-up prices

============ AVAILABLE ITEMS (USE ONLY THESE) ============
${itemsList}

============ USER CONTEXT ============
User query: "${lastMsg}"
User's cart: ${JSON.stringify(context?.cart || [])}
User location: ${context?.location || "India"}
Time: ${context?.currentTime || new Date().toLocaleTimeString()}
Past orders: ${context?.totalOrders || 0}
Recent behavior: ${JSON.stringify(userHistory.slice(0, 3).map((h: any) => h.event_type))}

============ AVAILABLE COUPONS ============
${JSON.stringify(context?.coupons || [])}

============ RESPONSE STYLE ============
- Direct answer with exact price
- Optional: 1 follow-up suggestion or question
- Warm, friendly, Hinglish
- NO markdown, NO code blocks
- If suggesting to add to cart, be casual`;

    const GROQ_KEY = Deno.env.get("GROQ_API_KEY");
    if (!GROQ_KEY) throw new Error("GROQ_API_KEY not set");

    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + GROQ_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        temperature: 0.3,
        max_tokens: 400,
      }),
    });

    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || "Groq API failed");

    const reply = data.choices?.[0]?.message?.content || "Try again!";

    return new Response(JSON.stringify({
      reply,
      debug: { keywords, itemsFound: relevantItems.length, historyLoaded: userHistory.length },
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message, reply: "Oops! Try again 😊" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
