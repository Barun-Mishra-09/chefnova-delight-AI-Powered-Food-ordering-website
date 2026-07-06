import { useEffect } from "react";
import { useAIStore, useCartStore, useAppStore } from "@/stores";
import { useRouterState } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase/client";

const MIN_GAP_MS = 20000;
let lastSuggestionTime = 0;
let lastClickedItem: { name: string; time: number } | null = null;

function suggest(text: string) {
  const now = Date.now();
  if (now - lastSuggestionTime < MIN_GAP_MS) return;
  if (useAIStore.getState().isChatOpen) return;
  lastSuggestionTime = now;
  const store = useAIStore.getState();
  const proactiveMsg = {
    id: "proactive-" + now,
    role: "ai" as const,
    text,
    time: new Date().toISOString(),
  };
  useAIStore.setState({
    chatMessages: [...store.chatMessages, proactiveMsg],
    isChatOpen: true,
  });
}

export function useProactiveAI() {
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Global click listener - catches ALL clicks
    async function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target) return;

      // Detect food item click by looking at nearby text
      const card = target.closest("div, article, section, button, a");
      if (!card) return;

      const cardText = (card.textContent || "").trim();

      // Match Rs XXX pattern to detect food card
      const priceMatch = cardText.match(/Rs\s*(\d+)|₹\s*(\d+)/);
      if (!priceMatch) return;

      const price = priceMatch[1] || priceMatch[2];

      // Try to extract item name (first few words before price)
      const lines = cardText.split("\n").map(l => l.trim()).filter(l => l.length > 0);
      let itemName = "";
      for (const line of lines) {
        if (line.length > 3 && line.length < 60 && !/^\d/.test(line) && !line.includes("Rs") && !line.includes("₹")) {
          itemName = line;
          break;
        }
      }

      if (!itemName || itemName.toLowerCase().includes("add") || itemName.toLowerCase().includes("proceed")) return;

      // Skip if just clicked the same item
      if (lastClickedItem?.name === itemName && Date.now() - lastClickedItem.time < 5000) return;
      lastClickedItem = { name: itemName, time: Date.now() };

      // Search in supabase to verify it's a real menu item
      const { data } = await supabase.rpc("search_menu", { query_text: itemName.split(" ").slice(0, 2).join(" "), max_results: 3 });
      if (!data || data.length === 0) return;

      const match = data.find((i: any) => itemName.toLowerCase().includes(i.name.toLowerCase()) || i.name.toLowerCase().includes(itemName.toLowerCase()));
      if (!match) return;

      // Trigger proactive AI
      const cart = useCartStore.getState();
      const alreadyInCart = cart.items.find((c: any) => c.item.name === match.name);

      if (alreadyInCart) {
        suggest("You're viewing " + match.name + " again. It's already in your cart! Want to increase quantity? Just say 'add " + match.name.toLowerCase() + "'");
      } else {
        suggest("I noticed you're checking out " + match.name + " (Rs " + match.price + " from " + match.restaurant_name + "). Should I add it to your cart? Type 'yes' or 'add " + match.name.toLowerCase() + "'");
      }
    }

    // Page-based suggestion
    let pageTimer: any = null;
    function startPageTimer() {
      if (pageTimer) clearTimeout(pageTimer);
      if (!window.location.pathname.includes("/restaurant/")) return;

      pageTimer = setTimeout(() => {
        const cart = useCartStore.getState();
        const weather = useAppStore.getState().weather;
        if (cart.items.length === 0) {
          const hour = new Date().getHours();
          const mealTime = hour < 12 ? "breakfast" : hour < 17 ? "lunch" : hour < 21 ? "dinner" : "late night snack";
          const isRainy = weather.condition?.toLowerCase().includes("rain");
          const suggestion = isRainy
            ? "Perfect rainy weather! Want hot " + mealTime + " picks? Try asking 'weather ke liye kya khau' or 'make me a combo'"
            : "Exploring menu? I can help! Ask me 'best for " + mealTime + "' or 'under 300' for budget options";
          suggest(suggestion);
        }
      }, 12000);
    }

    document.addEventListener("click", handleClick, true);
    startPageTimer();

    return () => {
      document.removeEventListener("click", handleClick, true);
      if (pageTimer) clearTimeout(pageTimer);
    };
  }, [path]);

  // Handle "yes" reply to proactive suggestions
  useEffect(() => {
    if (typeof window === "undefined") return;
    const unsub = useAIStore.subscribe((state, prev) => {
      const lastUserMsg = state.chatMessages.filter((m) => m.role === "user").pop();
      const prevLastUserMsg = prev.chatMessages.filter((m) => m.role === "user").pop();
      if (!lastUserMsg || lastUserMsg.id === prevLastUserMsg?.id) return;

      const text = lastUserMsg.text.toLowerCase().trim();
      if ((text === "yes" || text === "y" || text === "haan" || text === "ha") && lastClickedItem) {
        useAIStore.getState().sendMessage("add " + lastClickedItem.name + " to cart");
        lastClickedItem = null;
      }
    });
    return () => unsub();
  }, []);
}
