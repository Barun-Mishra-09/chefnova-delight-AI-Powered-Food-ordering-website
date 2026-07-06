import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MenuItem, Restaurant, Coupon } from "@/lib/seed";
import { coupons as ALL_COUPONS, restaurants } from "@/lib/seed";
import { menuItems as ALL_MENU_ITEMS } from "@/lib/seed";
if (typeof globalThis !== "undefined") { (globalThis as any).__cachedMenuItems = ALL_MENU_ITEMS.slice(0, 100).map((m: any) => ({ id: m.id, name: m.name, price: m.discountedPrice || m.price, category: m.category, restaurantId: m.restaurantId, isVeg: m.isVeg })); }
import { supabase } from "@/lib/supabase/client";
import { logBehavior } from "@/lib/syncMenuToSupabase";
import { detectIntent, executeTool, confirmAction, type AgentAction } from "@/lib/aiAgent";

// ===== AUTH =====
export type User = {
  id: string; name: string; email: string; phone?: string;
  avatar?: string; role: "user" | "admin"; createdAt: string;
  prefs?: { veg?: "veg" | "nonveg" | "both"; cuisines?: string[]; spice?: number; allergies?: string[] };
  isFirstOrder?: boolean;
};

type AuthState = {
  user: User | null; isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (data: { name: string; email: string; phone?: string; password: string }) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
  loadSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist((set, get) => ({
    user: null, isAuthenticated: false,
    login: async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error("Login failed");
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
      const isAdmin = email.toLowerCase() === "admin@chefnova.com";
      const user: User = {
        id: data.user.id, email: data.user.email!,
        name: profile?.full_name || email.split("@")[0],
        phone: profile?.phone, avatar: profile?.avatar_url,
        role: isAdmin ? "admin" : "user",
        createdAt: data.user.created_at, isFirstOrder: false,
      };
      set({ user, isAuthenticated: true });
      return user;
    },
    signup: async (data) => {
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email, password: data.password,
        options: { data: { full_name: data.name, phone: data.phone } }
      });
      if (error) throw new Error(error.message);
      if (!authData.user) throw new Error("Signup failed");
      await supabase.from("profiles").insert({ id: authData.user.id, full_name: data.name, phone: data.phone });
      const user: User = {
        id: authData.user.id, email: data.email, name: data.name, phone: data.phone,
        role: "user", createdAt: new Date().toISOString(), isFirstOrder: true,
      };
      set({ user, isAuthenticated: true });
      return user;
    },
    loginWithGoogle: async () => {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/home" }
      });
      if (error) throw new Error(error.message);
      return {} as User;
    },
    logout: async () => {
      await supabase.auth.signOut();
      set({ user: null, isAuthenticated: false });
    },
    updateProfile: async (patch) => {
      const current = get().user;
      if (!current) return;
      await supabase.from("profiles").update({
        full_name: patch.name, phone: patch.phone, avatar_url: patch.avatar,
      }).eq("id", current.id);
      set({ user: { ...current, ...patch } });
    },
    loadSession: async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.session.user.id).single();
        const isAdmin = data.session.user.email?.toLowerCase() === "admin@chefnova.com";
        set({
          user: {
            id: data.session.user.id, email: data.session.user.email!,
            name: profile?.full_name || data.session.user.email!.split("@")[0],
            phone: profile?.phone, avatar: profile?.avatar_url,
            role: isAdmin ? "admin" : "user",
            createdAt: data.session.user.created_at, isFirstOrder: false,
          },
          isAuthenticated: true,
        });
      }
    },
  }), { name: "chefnova-auth" })
);

// ===== CART =====
export type CartItem = { item: MenuItem; quantity: number; customizationText?: string; lineId: string };

type CartState = {
  items: CartItem[]; restaurant: Restaurant | null;
  coupon: Coupon | null; tip: number;
  addItem: (item: MenuItem, restaurant: Restaurant, customizationText?: string, extra?: number) => void;
  removeItem: (lineId: string) => void;
  updateQuantity: (lineId: string, q: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => string | null;
  removeCoupon: () => void;
  setTip: (n: number) => void;
  getSubtotal: () => number;
  getDeliveryFee: () => number;
  getPlatformFee: () => number;
  getTax: () => number;
  getDiscount: () => number;
  getTotal: () => number;
};

export const useCartStore = create<CartState>()(
  persist((set, get) => ({
    items: [], restaurant: null, coupon: null, tip: 0,
    addItem: (item, restaurant, customizationText, extra = 0) => {
      logBehavior("cart_add", { itemName: item.name, price: item.discountedPrice || item.price, restaurant: restaurant.name }).catch(() => {});
      const state = get();
      if (state.restaurant && state.restaurant.id !== restaurant.id) {
        if (!confirm(`Your cart has items from ${state.restaurant.name}. Replace with items from ${restaurant.name}?`)) return;
        set({ items: [], restaurant: null, coupon: null });
      }
      const lineKey = item.id + "|" + (customizationText || "");
      const existing = state.items.find((c) => c.lineId === lineKey);
      const priced = { ...item, price: (item.discountedPrice ?? item.price) + extra };
      if (existing) {
        set({ items: state.items.map((c) => c.lineId === lineKey ? { ...c, quantity: c.quantity + 1 } : c) });
      } else {
        set({ items: [...state.items, { item: priced, quantity: 1, customizationText, lineId: lineKey }], restaurant });
      }
    },
    removeItem: (lineId) => {
      const items = get().items.filter((c) => c.lineId !== lineId);
      set({ items, restaurant: items.length ? get().restaurant : null, coupon: items.length ? get().coupon : null });
    },
    updateQuantity: (lineId, q) => {
      if (q <= 0) return get().removeItem(lineId);
      set({ items: get().items.map((c) => c.lineId === lineId ? { ...c, quantity: q } : c) });
    },
    clearCart: () => set({ items: [], restaurant: null, coupon: null, tip: 0 }),
    applyCoupon: (code) => {
      const c = ALL_COUPONS.find((x) => x.code.toLowerCase() === code.toLowerCase().trim());
      if (!c) return "Invalid coupon code";
      const sub = get().getSubtotal();
      if (sub < c.minOrder) return `Minimum order Rs ${c.minOrder} required`;
      set({ coupon: c });
      return null;
    },
    removeCoupon: () => set({ coupon: null }),
    setTip: (n) => set({ tip: n }),
    getSubtotal: () => get().items.reduce((s, c) => s + c.item.price * c.quantity, 0),
    getDeliveryFee: () => {
      const r = get().restaurant; if (!r) return 0;
      const sub = get().getSubtotal();
      if (get().coupon?.type === "freedel") return 0;
      return sub >= r.freeAbove ? 0 : r.deliveryFee;
    },
    getPlatformFee: () => (get().items.length ? 5 : 0),
    getTax: () => Math.round(get().getSubtotal() * 0.05),
    getDiscount: () => {
      const c = get().coupon; if (!c) return 0;
      const sub = get().getSubtotal();
      if (c.type === "freedel") {
        const r = get().restaurant; if (!r) return 0;
        return sub >= r.freeAbove ? 0 : r.deliveryFee;
      }
      if (c.type === "flat") return c.value;
      if (c.type === "percent") return Math.min(Math.round(sub * (c.value / 100)), c.maxDiscount ?? Infinity);
      return 0;
    },
    getTotal: () => {
      const s = get();
      return Math.max(0, s.getSubtotal() + s.getDeliveryFee() + s.getPlatformFee() + s.getTax() - s.getDiscount() + s.tip);
    },
  }), { name: "chefnova-cart" })
);

// ===== APP =====
type Notification = { id: string; title: string; body: string; time: string; read: boolean; type: "order" | "offer" | "ai" | "system" };
type Weather = { city: string; temp: number; condition: string; icon: string };

type AppState = {
  mode: "delivery" | "dine_in"; theme: "dark" | "light";
  userLocation: { lat: number; lng: number; address: string };
  notifications: Notification[]; unreadCount: number; weather: Weather;
  favorites: string[]; favoriteRestaurants: string[];
  setMode: (m: "delivery" | "dine_in") => void;
  toggleTheme: () => void;
  markAllRead: () => void;
  toggleFavorite: (id: string) => void;
  toggleFavoriteRestaurant: (id: string) => void;
};

const seedNotifs = (): Notification[] => [
  { id: "n1", title: "50 percent off first order", body: "Use code WELCOME50 at checkout", time: new Date(Date.now() - 2 * 60000).toISOString(), read: false, type: "offer" },
  { id: "n2", title: "Hyderabadi Biryani trending", body: "Spice Garden order before 9pm", time: new Date(Date.now() - 15 * 60000).toISOString(), read: false, type: "ai" },
  { id: "n3", title: "Free delivery above 500", body: "Available today only", time: new Date(Date.now() - 60 * 60000).toISOString(), read: true, type: "offer" },
];

export const useAppStore = create<AppState>()(
  persist((set, get) => ({
    mode: "delivery", theme: "dark",
    userLocation: { lat: 20.5937, lng: 78.9629, address: "Search or tap on map to set your location" },
    notifications: seedNotifs(), unreadCount: 3,
    weather: { city: "Bangalore", temp: 32, condition: "Sunny", icon: "sun" },
    favorites: [], favoriteRestaurants: [],
    setMode: (m) => set({ mode: m }),
    toggleTheme: () => {
      const t = get().theme === "dark" ? "light" : "dark";
      set({ theme: t });
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("light", t === "light");
        document.documentElement.classList.toggle("dark", t === "dark");
      }
    },
    markAllRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })), unreadCount: 0 })),
    toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] })),
    toggleFavoriteRestaurant: (id) => set((s) => ({ favoriteRestaurants: s.favoriteRestaurants.includes(id) ? s.favoriteRestaurants.filter((x) => x !== id) : [...s.favoriteRestaurants, id] })),
  }), { name: "chefnova-app" })
);

// ===== CELEBRATION =====
export type CelebrationType = "order" | "payment" | "booking" | "signup" | "first_order";
type CelebrationState = {
  isVisible: boolean; type: CelebrationType; data: Record<string, any>;
  show: (type: CelebrationType, data?: Record<string, any>) => void;
  hide: () => void;
};
export const useCelebrationStore = create<CelebrationState>((set) => ({
  isVisible: false, type: "order", data: {},
  show: (type, data = {}) => set({ isVisible: true, type, data }),
  hide: () => set({ isVisible: false }),
}));

// ===== ORDERS (Supabase Connected) =====
export type Order = {
  id: string; createdAt: string; restaurant: Restaurant; items: CartItem[];
  subtotal: number; deliveryFee: number; platformFee: number; tax: number;
  discount: number; tip: number; total: number;
  status: "placed" | "confirmed" | "preparing" | "ready" | "picked" | "ontheway" | "delivered" | "cancelled";
  paymentMethod: string; mode: "delivery" | "dine_in"; address?: string; rated?: boolean;
};

type OrderState = {
  current: Order | null; history: Order[]; loading: boolean;
  placeOrder: (o: Omit<Order, "id" | "createdAt" | "status">) => Promise<Order>;
  loadOrders: () => Promise<void>;
  advance: (id: string) => Promise<void>;
  cancel: (id: string) => Promise<void>;
};

export const useOrderStore = create<OrderState>()(
  persist((set, get) => ({
    current: null, history: [], loading: false,

    placeOrder: async (o) => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;
      if (!userId) throw new Error("Please login to place order");

      const { count } = await supabase.from("orders").select("*", { count: "exact", head: true });
      const orderNum = ((count || 0) + 1).toString().padStart(6, "0");
      const orderId = "CHEF-ORD-" + orderNum;
      const createdAt = new Date().toISOString();

      const { error } = await supabase.from("orders").insert({
        id: crypto.randomUUID(),
        user_id: userId,
        items: {
          orderId,
          restaurant: o.restaurant,
          items: o.items,
          subtotal: o.subtotal,
          deliveryFee: o.deliveryFee,
          platformFee: o.platformFee,
          tax: o.tax,
          discount: o.discount,
          tip: o.tip,
          paymentMethod: o.paymentMethod,
          mode: o.mode,
        },
        total_amount: o.total,
        status: "placed",
        delivery_address: o.address,
      });

      if (error) {
        console.error("Order save error:", error);
        throw new Error("Failed to save order: " + error.message);
      }

      logBehavior("order_placed", { orderId, total: o.total, itemsCount: o.items.length, paymentMethod: o.paymentMethod }).catch(() => {});
      const order: Order = { ...o, id: orderId, createdAt, status: "placed" };
      set({ current: order, history: [order, ...get().history] });
      return order;
    },

    loadOrders: async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;
      if (!userId) return;

      set({ loading: true });
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Load orders error:", error);
        set({ loading: false });
        return;
      }

      const orders: Order[] = (data || []).map((row: any) => ({
        id: row.items?.orderId || row.id,
        createdAt: row.created_at,
        restaurant: row.items?.restaurant,
        items: row.items?.items || [],
        subtotal: row.items?.subtotal || 0,
        deliveryFee: row.items?.deliveryFee || 0,
        platformFee: row.items?.platformFee || 0,
        tax: row.items?.tax || 0,
        discount: row.items?.discount || 0,
        tip: row.items?.tip || 0,
        total: row.total_amount,
        status: row.status,
        paymentMethod: row.items?.paymentMethod || "unknown",
        mode: row.items?.mode || "delivery",
        address: row.delivery_address,
      }));

      set({ history: orders, current: orders[0] || null, loading: false });
    },

    advance: async (id) => {
      const flow: Order["status"][] = ["placed", "confirmed", "preparing", "ready", "picked", "ontheway", "delivered"];
      const state = get();
      const order = state.history.find((o) => o.id === id);
      if (!order) return;
      const idx = flow.indexOf(order.status);
      if (idx < 0 || idx >= flow.length - 1) return;
      const newStatus = flow[idx + 1];

      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;
      if (userId) {
        await supabase.from("orders").update({ status: newStatus })
          .eq("user_id", userId)
          .filter("items->>orderId", "eq", id);
      }

      const update = (o: Order) => o.id === id ? { ...o, status: newStatus } : o;
      set({ current: state.current ? update(state.current) : null, history: state.history.map(update) });
    },

    cancel: async (id) => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;
      if (userId) {
        await supabase.from("orders").update({ status: "cancelled" })
          .eq("user_id", userId)
          .filter("items->>orderId", "eq", id);
      }
      const update = (o: Order) => (o.id === id ? { ...o, status: "cancelled" as const } : o);
      set((s) => ({ current: s.current ? update(s.current) : null, history: s.history.map(update) }));
    },
  }), { name: "chefnova-orders" })
);

// ===== AI =====
type ChatMsg = { id: string; role: "user" | "ai"; text: string; time: string; action?: AgentAction };
type AIState = {
  chatMessages: ChatMsg[]; isChatOpen: boolean; isTyping: boolean;
  behaviorLog: { event: string; data: any; time: string }[];
  toggleChat: () => void;
  sendMessage: (text: string) => Promise<void>;
  confirmAgentAction: (msgId: string, action: AgentAction) => Promise<void>;
  logBehavior: (event: string, data: any) => void;
};
export const useAIStore = create<AIState>((set, get) => ({
  chatMessages: [{ id: "m0", role: "ai", text: "Hey there! I am Nova, your personal food assistant. Ask me anything about menu, prices, or get recommendations!", time: new Date().toISOString() }],
  isChatOpen: false,
  isTyping: false,
  behaviorLog: [],
  toggleChat: () => set((s) => ({ isChatOpen: !s.isChatOpen })),
  logBehavior: (event, data) => set((s) => ({ behaviorLog: [...s.behaviorLog.slice(-99), { event, data, time: new Date().toISOString() }] })),
  confirmAgentAction: async (msgId: string, action: AgentAction) => {
    const result = await confirmAction(action);
    const msgs = get().chatMessages.map((m) => m.id === msgId ? { ...m, action: undefined } : m);
    const aiMsg: ChatMsg = { id: "a" + Date.now(), role: "ai", text: result, time: new Date().toISOString() };
    set({ chatMessages: [...msgs, aiMsg] });
  },

  sendMessage: async (text: string) => {
    const userMsg: ChatMsg = { id: "u" + Date.now(), role: "user", text, time: new Date().toISOString() };
    set({ chatMessages: [...get().chatMessages, userMsg], isTyping: true });

    try {
      // AGENT: Try intent detection first
      const intent = await detectIntent(text);
      if (intent) {
        const agentRes = await executeTool(intent.tool, intent.args);
        const aiMsg: ChatMsg = {
          id: "a" + Date.now(),
          role: "ai",
          text: agentRes.reply,
          time: new Date().toISOString(),
          action: agentRes.action,
        };
        set({ chatMessages: [...get().chatMessages, aiMsg], isTyping: false });

        // Auto-navigate if navigate action with no confirm
        if (agentRes.action && (agentRes.action.tool === "navigate" || agentRes.action.tool === "do_navigate") && !agentRes.action.needsConfirm) {
          setTimeout(() => {
            if (typeof window !== "undefined") window.location.href = agentRes.action!.args.path;
          }, 800);
        }
        return;
      }
      const cartState = useCartStore.getState();
      const authState = useAuthStore.getState();
      const orderState = useOrderStore.getState();
      const appState = useAppStore.getState();
      const userName = authState.user?.name || "Foodie";
      const firstName = userName.split(" ")[0];

      const q = text.toLowerCase().trim();
      const hour = new Date().getHours();
      const timeGreeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
      const mealSuggest = hour < 11 ? "breakfast" : hour < 15 ? "lunch" : hour < 18 ? "snacks" : "dinner";

      const stopwords = new Set(["the","is","a","an","of","and","or","in","on","at","to","for","what","how","kya","hai","ka","ki","ke","me","mera","aap","koi","please","tell","give","show","do","you","have","any","some","price","cost","rs","rupees","na","this","that","kitna","kitne","kaisa","kaise"]);
      const keywords = q.replace(/[^\w\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !stopwords.has(w));

      let reply = "";

      const isGreeting = /^(hi|hii|hey|hlo|hello|hola|namaste|namaskar|yo|sup|hai|helo|heyy)/i.test(q) || q.length <= 4;
      const isThanks = /(thank|thanks|thx|shukriya|dhanyavaad)/i.test(q);
      const isBye = /(bye|goodbye|see you|alvida|tata)/i.test(q);
      const isHelp = /(help|kaise|what can you)/i.test(q);
      const isCartQuery = /(cart|mera cart|my cart|kya hai cart|basket)/i.test(q);
      const isCouponQuery = /(coupon|discount|offer|deal|promo)/i.test(q);
      const isOrderQuery = /(order status|track|my order|order kaha|delivery status)/i.test(q);
      const isRecommend = /(recommend|suggest|kya khau|kya order|batao|acha kya|best|popular|top)/i.test(q);
      const isCheapest = /(cheapest|sasta|kam price|low price|budget|under \d+)/i.test(q);
      const isExpensive = /(premium|expensive|luxury|special|mahenga)/i.test(q);
      const isVeg = /(veg only|vegetarian|pure veg|only veg)/i.test(q);
      const isNonVeg = /(non.?veg|nonveg|chicken|mutton|meat)/i.test(q);
      const isSpicy = /(spicy|teekha|chatpata|hot)/i.test(q);
      const isSweet = /(sweet|meetha|dessert|mithai)/i.test(q);

      if (isGreeting) {
        const greetings = [
          "Hey " + firstName + "! Good " + timeGreeting + "! Ready to order some delicious " + mealSuggest + "?",
          "Hi " + firstName + "! What are you craving today? I can suggest something amazing!",
          "Hello " + firstName + "! Perfect time for " + mealSuggest + ". Want me to recommend something?",
          firstName + ", welcome back! Try our bestsellers or tell me what you feel like eating!",
        ];
        reply = greetings[Math.floor(Math.random() * greetings.length)];
      } else if (isThanks) {
        reply = "Anytime " + firstName + "! Happy eating! Enjoy your meal!";
      } else if (isBye) {
        reply = "Bye " + firstName + "! Come back soon. Your food adventures await!";
      } else if (isHelp) {
        reply = "I can help you with:\n\nFinding food (ask price of any dish)\nRecommendations (say 'recommend' or 'best')\nCart & orders (check status)\nCoupons & deals (say 'offers')\nVeg/Non-veg filter\nBudget picks (say 'cheapest')\n\nTry asking: 'What is Margherita price?' or 'Suggest something spicy'";
      } else if (isCartQuery) {
        if (cartState.items.length === 0) {
          reply = "Your cart is empty right now! Ask me for recommendations, or search any dish name. Trending: Chicken Tikka Pizza, Butter Chicken, Hyderabadi Biryani!";
        } else {
          const items = cartState.items.map((c: any) => c.item.name + " x" + c.quantity).join(", ");
          const total = cartState.getTotal();
          reply = "You have " + cartState.items.length + " item(s) in cart:\n" + items + "\n\nTotal: Rs " + total + "\nReady to checkout? Head to cart page!";
        }
      } else if (isCouponQuery) {
        const coupons = ALL_COUPONS.slice(0, 4).map((c: any) => "  - " + c.code + ": " + c.description).join("\n");
        reply = "Here are today's best offers:\n\n" + coupons + "\n\nApply on cart page for instant discount!";
      } else if (isOrderQuery) {
        if (orderState.current) {
          const emoji = orderState.current.status === "delivered" ? "delivered!" : orderState.current.status === "cancelled" ? "cancelled" : "in progress";
          reply = "Your order " + orderState.current.id + " is " + emoji.toUpperCase() + ". Total: Rs " + orderState.current.total + ". Check Orders page for live tracking!";
        } else if (orderState.history.length > 0) {
          reply = "You have placed " + orderState.history.length + " order(s) so far! Your recent one: " + orderState.history[0].id + ". Want to reorder?";
        } else {
          reply = "You haven't placed any orders yet. Grab your first order and earn +50 loyalty points!";
        }
      } else {
        let results: any[] = [];

        if (keywords.length > 0) {
          for (const kw of keywords.slice(0, 3)) {
            const { data } = await supabase.rpc("search_menu", { query_text: kw, max_results: 10 });
            if (data) results.push(...data);
          }
          const seen = new Set();
          results = results.filter((i: any) => {
            if (seen.has(i.id)) return false;
            seen.add(i.id);
            return true;
          });
        }

        if (isVeg) results = results.filter((i: any) => i.is_veg);
        if (isNonVeg) results = results.filter((i: any) => !i.is_veg);
        if (isCheapest) results.sort((a: any, b: any) => a.price - b.price);
        if (isExpensive) results.sort((a: any, b: any) => b.price - a.price);

        // Special case: no keyword but recommend intent
        if ((isRecommend || isSpicy || isSweet) && results.length === 0) {
          let query = supabase.from("menu_items_live").select("*");
          if (isVeg) query = query.eq("is_veg", true);
          if (isNonVeg) query = query.eq("is_veg", false);
          if (isSpicy) query = query.or("name.ilike.%spicy%,name.ilike.%chilli%,description.ilike.%spicy%");
          if (isSweet) query = query.or("category.ilike.%dessert%,category.ilike.%sweet%,name.ilike.%kheer%");
          const { data } = await query.eq("is_bestseller", true).order("rating", { ascending: false }).limit(5);
          results = data || [];
        }

        // Just "recommend" alone
        if (isRecommend && results.length === 0) {
          const { data } = await supabase.from("menu_items_live").select("*").eq("is_bestseller", true).order("rating", { ascending: false }).limit(5);
          results = data || [];
        }

        if (results.length > 0) {
          const exactMatch = results.find((i: any) => i.name.toLowerCase() === q || q.includes(i.name.toLowerCase()));

          if (exactMatch) {
            const veg = exactMatch.is_veg ? "VEG" : "NON-VEG";
            const savings = exactMatch.original_price > exactMatch.price ? " (Save Rs " + (exactMatch.original_price - exactMatch.price) + "!)" : "";
            reply = "Found it! " + exactMatch.name + "\n\nPrice: Rs " + exactMatch.price + savings + "\nRestaurant: " + exactMatch.restaurant_name + "\nRating: " + exactMatch.rating + " stars | " + veg + "\n\n" + (exactMatch.description || "Delicious choice!") + "\n\nShould I add it to your cart?";
          } else if (results.length === 1) {
            const i = results[0];
            const veg = i.is_veg ? "VEG" : "NON-VEG";
            reply = "Here's what I found:\n\n" + i.name + " - Rs " + i.price + "\nFrom " + i.restaurant_name + " | " + i.rating + " stars | " + veg + "\n\nWant to add it?";
          } else {
            const top = results.slice(0, 5);
            const list = top.map((i: any, idx: number) => (idx + 1) + ". " + i.name + " - Rs " + i.price + " (" + i.restaurant_name + ", " + i.rating + " stars)").join("\n");
            const filterNote = isVeg ? " veg" : isNonVeg ? " non-veg" : isCheapest ? " budget-friendly" : "";
            reply = "Found " + results.length + filterNote + " option(s) for you:\n\n" + list + "\n\nWhich one catches your eye?";
          }
        } else {
          const { data } = await supabase.from("menu_items_live").select("*").eq("is_bestseller", true).limit(4);
          const suggestions = (data || []).map((i: any) => i.name + " (Rs " + i.price + ")").join(", ");
          reply = "Hmm, I could not find that specific item on our menu right now. But you might love these bestsellers:\n\n" + suggestions + "\n\nOr tell me what cuisine you're in the mood for!";
        }
      }

      const aiMsg: ChatMsg = { id: "a" + Date.now(), role: "ai", text: reply, time: new Date().toISOString() };
      set({ chatMessages: [...get().chatMessages, aiMsg], isTyping: false });
    } catch (e) {
      console.error("AI error:", e);
      const aiMsg: ChatMsg = { id: "a" + Date.now(), role: "ai", text: "Oops! Something went wrong. Please try again in a moment.", time: new Date().toISOString() };
      set({ chatMessages: [...get().chatMessages, aiMsg], isTyping: false });
    }
  },
}));




// ===== ADDRESSES (Supabase Connected) =====
export type SavedAddress = {
  id: string;
  label: string;
  houseNo: string;
  landmark?: string;
  areaAddress: string;
  fullAddress: string;
  lat: number;
  lng: number;
  isDefault: boolean;
};

type AddressState = {
  addresses: SavedAddress[];
  loading: boolean;
  loadAddresses: () => Promise<void>;
  saveAddress: (a: Omit<SavedAddress, "id" | "isDefault">) => Promise<SavedAddress>;
  deleteAddress: (id: string) => Promise<void>;
  setDefault: (id: string) => Promise<void>;
};

export const useAddressStore = create<AddressState>()((set, get) => ({
  addresses: [],
  loading: false,

  loadAddresses: async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user?.id;
    if (!userId) return;
    set({ loading: true });
    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) { console.error(error); set({ loading: false }); return; }
    const addresses: SavedAddress[] = (data || []).map((r: any) => ({
      id: r.id,
      label: r.label,
      houseNo: r.house_no,
      landmark: r.landmark,
      areaAddress: r.area_address,
      fullAddress: r.full_address,
      lat: r.lat,
      lng: r.lng,
      isDefault: r.is_default,
    }));
    set({ addresses, loading: false });
  },

  saveAddress: async (a) => {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user?.id;
    if (!userId) throw new Error("Please login");
    const isFirst = get().addresses.length === 0;
    const { data, error } = await supabase.from("addresses").insert({
      user_id: userId,
      label: a.label,
      house_no: a.houseNo,
      landmark: a.landmark || null,
      area_address: a.areaAddress,
      full_address: a.fullAddress,
      lat: a.lat,
      lng: a.lng,
      is_default: isFirst,
    }).select().single();
    if (error) throw new Error(error.message);
    const saved: SavedAddress = {
      id: data.id, label: data.label, houseNo: data.house_no,
      landmark: data.landmark, areaAddress: data.area_address,
      fullAddress: data.full_address, lat: data.lat, lng: data.lng,
      isDefault: data.is_default,
    };
    set({ addresses: [saved, ...get().addresses] });
    return saved;
  },

  deleteAddress: async (id) => {
    const { error } = await supabase.from("addresses").delete().eq("id", id);
    if (error) throw new Error(error.message);
    set({ addresses: get().addresses.filter((a) => a.id !== id) });
  },

  setDefault: async (id) => {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user?.id;
    if (!userId) return;
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", userId);
    await supabase.from("addresses").update({ is_default: true }).eq("id", id);
    set({ addresses: get().addresses.map((a) => ({ ...a, isDefault: a.id === id })) });
  },
}));