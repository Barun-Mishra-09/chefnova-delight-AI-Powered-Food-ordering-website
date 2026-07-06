import { supabase } from "@/lib/supabase/client";
import { useCartStore, useAppStore, useOrderStore, useAuthStore } from "@/stores";
import { restaurants as ALL_RESTAURANTS } from "@/lib/seed";
import toast from "react-hot-toast";

export type PermissionMode = "auto" | "ask" | "suggest" | "blocked";

export type AgentSettings = {
  add_to_cart: PermissionMode;
  remove_from_cart: PermissionMode;
  apply_coupon: PermissionMode;
  navigate: PermissionMode;
  reorder: PermissionMode;
};

const DEFAULT_SETTINGS: AgentSettings = {
  add_to_cart: "ask",
  remove_from_cart: "ask",
  apply_coupon: "auto",
  navigate: "auto",
  reorder: "ask",
};

export function getSettings(): AgentSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem("chefnova-ai-settings");
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_SETTINGS;
}

export function saveSettings(s: Partial<AgentSettings>) {
  if (typeof window === "undefined") return;
  const cur = getSettings();
  localStorage.setItem("chefnova-ai-settings", JSON.stringify({ ...cur, ...s }));
}

export type AgentAction = {
  tool: string;
  args: any;
  needsConfirm: boolean;
  description: string;
};

export type AgentResponse = {
  reply: string;
  action?: AgentAction;
};

async function findItemByName(name: string): Promise<any> {
  const clean = name.trim().toLowerCase();
  if (clean.length < 2) return null;
  const { data } = await supabase.rpc("search_menu", { query_text: clean, max_results: 8 });
  if (!data || data.length === 0) return null;
  const exact = data.find((i: any) => i.name.toLowerCase() === clean);
  if (exact) return exact;
  const partial = data.find((i: any) => i.name.toLowerCase().includes(clean));
  return partial || data[0];
}

export async function detectIntent(text: string): Promise<{ tool: string; args: any } | null> {
  const q = text.toLowerCase().trim();

  // BLOCKED SENSITIVE actions
  if (/(pay(ment)?|checkout now|place order|delete\s+(account|address|order))/i.test(q)) {
    return { tool: "blocked_action", args: { intent: q } };
  }

  // ADD TO CART — multiple patterns
  let itemName: string | null = null;

  const addPatterns = [
    /^(?:please\s+)?add\s+(.+?)\s+(?:to\s+)?(?:my\s+)?cart$/i,
    /^add\s+(.+?)\s+cart$/i,
    /^(?:i\s+want\s+to\s+)?order\s+(.+)$/i,
    /^(?:cart\s+m[ea][in]?\s+)?add\s+(.+)$/i,
    /^(.+?)\s+(?:cart\s+m[ea][in]?\s+)?(?:add\s+kar[o]?|dal\s+d[oe]?)$/i,
    /^(.+?)\s+chahiye$/i,
    /^i\s+want\s+(.+)$/i,
  ];

  for (const pattern of addPatterns) {
    const m = q.match(pattern);
    if (m) {
      itemName = m[1].trim().replace(/^(the|a|an|do|please)\s+/i, "").replace(/\s+(please|kar\s*do|karo|dena|do)$/i, "");
      break;
    }
  }

  if (itemName && itemName.length > 2 && !/^(cart|order|help|menu|food)$/i.test(itemName)) {
    const item = await findItemByName(itemName);
    if (item) return { tool: "add_to_cart", args: { item } };
    // Item not found but user wanted to add
    return { tool: "item_not_found", args: { query: itemName } };
  }

  // REMOVE
  const removeMatch = q.match(/^(?:remove|hata\s*d?o|delete)\s+(.+?)(?:\s+from\s+cart)?$/i);
  if (removeMatch && !/(account|address)/i.test(q)) {
    return { tool: "remove_from_cart", args: { itemName: removeMatch[1].trim() } };
  }

  // APPLY COUPON
  const couponMatch = q.match(/(?:apply|lagao|use)\s+([A-Za-z0-9]+)/i);
  if (couponMatch) {
    return { tool: "apply_coupon", args: { code: couponMatch[1].toUpperCase() } };
  }

  // NAVIGATE
  const navMatch = q.match(/^(?:go\s+to|open|show|le\s*chal[oe]?|dikha[oe]?)\s+(cart|checkout|orders?|profile|home|addresses?|wallet|favou?rites?|search)$/i);
  if (navMatch) {
    let page = navMatch[1].toLowerCase().replace(/s$/, "");
    if (page === "favourite") page = "favorites";
    if (page === "order") page = "orders";
    if (page === "address") page = "addresses";
    return { tool: "navigate", args: { page } };
  }

  // TRACK ORDER
  if (/^(track|status|order\s+kaha|delivery\s+kab|where.+order)/i.test(q)) {
    return { tool: "track_order", args: {} };
  }

  // COMPARE
  const compareMatch = q.match(/compare\s+(.+?)\s+(?:vs|and|aur)\s+(.+)/i);
  if (compareMatch) {
    return { tool: "compare_items", args: { item1: compareMatch[1], item2: compareMatch[2] } };
  }

  // BUDGET
  const budgetMatch = q.match(/(?:under|below|budget|max)\s+(?:rs\s*)?(\d+)/i);
  if (budgetMatch) {
    return { tool: "budget_suggest", args: { maxPrice: parseInt(budgetMatch[1]) } };
  }

  // REORDER
  if (/^(reorder|dobara|same as last|pichla order)/i.test(q)) {
    return { tool: "reorder", args: {} };
  }
  // COMBO BUILDER
  if (/(make|build|suggest)\s+(?:me\s+)?(?:a\s+)?(?:meal|combo|thali|lunch|dinner|breakfast)/i.test(q)) {
    return { tool: "combo_builder", args: { budget: 300 } };
  }

  // CART OPTIMIZER
  const optMatch = q.match(/(?:cart|order|meal)\s+under\s+(?:rs\s*)?(\d+)/i);
  if (optMatch) {
    return { tool: "cart_optimizer", args: { maxTotal: parseInt(optMatch[1]) } };
  }

  // GROUP ORDER
  const groupMatch = q.match(/(?:for|order)\s+(\d+)\s+(?:people|persons?|friends|guys)/i);
  if (groupMatch) {
    return { tool: "group_order", args: { count: parseInt(groupMatch[1]) } };
  }

  // WEATHER SUGGEST
  if (/(mausam|weather|barish|rain|cold|hot)\s*(?:me[in]?|ke\s+liye|for)/i.test(q)) {
    return { tool: "weather_suggest", args: {} };
  }

  // RESTAURANT COMPARE
  const restCmpMatch = q.match(/(?:best|top|which)\s+(?:restaurant|place)\s+(?:for\s+)?(.+)/i);
  if (restCmpMatch) {
    return { tool: "restaurant_finder", args: { cuisine: restCmpMatch[1] } };
  }


  return null;
}

export async function executeTool(tool: string, args: any): Promise<AgentResponse> {
  const settings = getSettings();
  const cart = useCartStore.getState();
  const orders = useOrderStore.getState();

  switch (tool) {
    case "add_to_cart": {
      const perm = settings.add_to_cart;
      const item = args.item;
      if (!item) return { reply: "I couldn't find that item on our menu." };

      const restaurant = ALL_RESTAURANTS.find((r) => r.id === item.restaurant_id);
      if (!restaurant) return { reply: "Restaurant not found for this item." };

      const menuItem = {
        id: item.id,
        restaurantId: item.restaurant_id,
        category: item.category,
        name: item.name,
        description: item.description || "",
        price: item.original_price || item.price,
        discountedPrice: item.price,
        image: item.image_url,
        isVeg: item.is_veg,
        isBestseller: item.is_bestseller,
        spiceLevel: 0,
        calories: 0,
        prepTime: item.prep_time || 20,
        rating: item.rating,
      };

      if (perm === "blocked") {
        return { reply: "Add to cart is blocked in your settings." };
      }

      if (perm === "auto") {
        cart.addItem(menuItem as any, restaurant as any);
        toast.success(item.name + " added!");
        return { reply: "Done! " + item.name + " (Rs " + item.price + ") added to your cart." };
      }

      // ASK / SUGGEST
      return {
        reply: "Should I add " + item.name + " (Rs " + item.price + " from " + item.restaurant_name + ") to your cart?",
        action: {
          tool: "add_to_cart",
          args,
          needsConfirm: true,
          description: "Add " + item.name,
        }
      };
    }

    case "item_not_found": {
      const { data } = await supabase.from("menu_items_live").select("*").eq("is_bestseller", true).limit(4);
      const suggestions = (data || []).map((i: any) => i.name + " (Rs " + i.price + ")").join(", ");
      return {
        reply: "Sorry, I couldn't find '" + args.query + "' on our menu. Try our bestsellers: " + suggestions
      };
    }

    case "remove_from_cart": {
      const perm = settings.remove_from_cart;
      const cartItem = cart.items.find((c) => c.item.name.toLowerCase().includes(args.itemName.toLowerCase()));
      if (!cartItem) return { reply: "'" + args.itemName + "' is not in your cart." };

      if (perm === "auto") {
        cart.removeItem(cartItem.lineId);
        toast.success("Removed " + cartItem.item.name);
        return { reply: "Removed " + cartItem.item.name + " from cart." };
      }
      return {
        reply: "Remove " + cartItem.item.name + " from cart?",
        action: {
          tool: "remove_from_cart_confirm",
          args: { lineId: cartItem.lineId, name: cartItem.item.name },
          needsConfirm: true,
          description: "Remove " + cartItem.item.name,
        }
      };
    }

    case "apply_coupon": {
      const perm = settings.apply_coupon;
      if (perm === "auto") {
        const err = cart.applyCoupon(args.code);
        if (err) return { reply: "Couldn't apply: " + err };
        toast.success("Coupon " + args.code + " applied!");
        return { reply: "Coupon " + args.code + " applied! Saved Rs " + cart.getDiscount() };
      }
      return {
        reply: "Apply coupon " + args.code + "?",
        action: {
          tool: "apply_coupon_confirm",
          args,
          needsConfirm: true,
          description: "Apply " + args.code,
        }
      };
    }

    case "navigate": {
      const routes: Record<string, string> = {
        cart: "/cart",
        checkout: "/checkout",
        orders: "/orders",
        profile: "/profile",
        home: "/home",
        addresses: "/addresses",
        wallet: "/wallet",
        favorites: "/favorites",
        search: "/search",
      };
      const path = routes[args.page];
      if (!path) return { reply: "Page not found." };
      return {
        reply: "Taking you to " + args.page + "...",
        action: {
          tool: "do_navigate",
          args: { path },
          needsConfirm: false,
          description: "Go to " + args.page,
        }
      };
    }

    case "track_order": {
      if (orders.current) {
        return {
          reply: "Your order " + orders.current.id + " is " + orders.current.status.toUpperCase() + ". Total: Rs " + orders.current.total,
        };
      }
      return { reply: "No active orders. Ready to place one?" };
    }

    case "compare_items": {
      const i1 = await findItemByName(args.item1);
      const i2 = await findItemByName(args.item2);
      if (!i1 || !i2) return { reply: "One or both items not found." };
      const cheaper = i1.price < i2.price ? i1 : i2;
      const diff = Math.abs(i1.price - i2.price);
      return {
        reply: "COMPARISON:\n\n" + i1.name + " - Rs " + i1.price + " | " + i1.rating + " stars\n" + i2.name + " - Rs " + i2.price + " | " + i2.rating + " stars\n\n" + cheaper.name + " is Rs " + diff + " cheaper."
      };
    }

    case "budget_suggest": {
      const { data } = await supabase.from("menu_items_live").select("*").lte("price", args.maxPrice).order("rating", { ascending: false }).limit(6);
      if (!data || data.length === 0) return { reply: "No items under Rs " + args.maxPrice };
      const list = data.map((i: any) => i.name + " - Rs " + i.price + " (" + i.restaurant_name + ")").join("\n");
      return { reply: "Under Rs " + args.maxPrice + ":\n\n" + list };
    }

    case "reorder": {
      const perm = settings.reorder;
      const last = orders.history[0];
      if (!last) return { reply: "No past orders to reorder." };
      const itemNames = last.items.map((c: any) => c.item.name + " x" + c.quantity).join(", ");
      if (perm === "auto") {
        last.items.forEach((c: any) => {
          if (last.restaurant) cart.addItem(c.item, last.restaurant);
        });
        toast.success("Reordered!");
        return { reply: "Added your last order: " + itemNames };
      }
      return {
        reply: "Reorder your last one? Items: " + itemNames + " (Rs " + last.total + ")",
        action: {
          tool: "reorder_confirm",
          args: { orderId: last.id },
          needsConfirm: true,
          description: "Reorder",
        }
      };
    }

    case "blocked_action": {
      return {
        reply: "For your security, I don't handle payments or sensitive actions. Please use the Cart or Checkout page directly."
      };
    }

    default:
      return { reply: "Command not recognized." };
  }
}

export async function confirmAction(action: AgentAction): Promise<string> {
  const cart = useCartStore.getState();
  const orders = useOrderStore.getState();

  switch (action.tool) {
    case "add_to_cart": {
      const item = action.args.item;
      const restaurant = ALL_RESTAURANTS.find((r) => r.id === item.restaurant_id);
      if (!restaurant) return "Restaurant not found";
      const menuItem = {
        id: item.id, restaurantId: item.restaurant_id, category: item.category,
        name: item.name, description: item.description || "",
        price: item.original_price || item.price, discountedPrice: item.price,
        image: item.image_url, isVeg: item.is_veg, isBestseller: item.is_bestseller,
        spiceLevel: 0, calories: 0, prepTime: item.prep_time || 20, rating: item.rating,
      };
      cart.addItem(menuItem as any, restaurant as any);
      toast.success(item.name + " added!");
      return item.name + " added to your cart! View cart to checkout.";
    }
    case "remove_from_cart_confirm": {
      cart.removeItem(action.args.lineId);
      toast.success("Removed");
      return "Removed " + action.args.name;
    }
    case "apply_coupon_confirm": {
      const err = cart.applyCoupon(action.args.code);
      if (err) return "Failed: " + err;
      return "Coupon applied! Saved Rs " + cart.getDiscount();
    }
    case "reorder_confirm": {
      const order = orders.history.find((o) => o.id === action.args.orderId);
      if (!order) return "Order not found";
      order.items.forEach((c: any) => {
        if (order.restaurant) cart.addItem(c.item, order.restaurant);
      });
      return "Reordered! Check your cart.";
    }
    case "cart_optimize_confirm": {
      const cart = useCartStore.getState();
      const toRemove = cart.items.filter((c: any) => action.args.removeNames.includes(c.item.name));
      toRemove.forEach((c: any) => cart.removeItem(c.lineId));
      toast.success("Cart optimized!");
      return "Cart optimized! New total: Rs " + cart.getTotal();
    }

  }
  return "Done!";
}
