import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouterState, useNavigate } from "@tanstack/react-router";
import { Bot, Mic, Minus, Send, Sparkles, X, Check, Ban } from "lucide-react";
import { useAIStore } from "@/stores";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";

const QUICK = [
  "Recommend something",
  "Track my order",
  "Today's deals",
  "Under 200",
];

export function AIChat() {
  const { chatMessages, isTyping, sendMessage, confirmAgentAction } = useAIStore();
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(false);
  const [input, setInput] = useState("");
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  const voice = useVoiceSearch((t) => setInput(t));

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" });
  }, [chatMessages, isTyping]);

  const hidden = path === "/" || path.startsWith("/auth") || path.startsWith("/admin");
  if (hidden) return null;

  async function send(text?: string) {
    const t = (text ?? input).trim();
    if (!t) return;
    setInput("");
    try {
      await sendMessage(t);
    } catch (e) {
      console.error("Send error:", e);
    }
  }

  function cancelAction(msgId: string) {
    const msgs = useAIStore.getState().chatMessages.map((x) =>
      x.id === msgId ? { ...x, action: undefined } : x
    );
    useAIStore.setState({ chatMessages: msgs });
  }

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => { setOpen(true); setMin(false); }}
        className={"bg-gradient-brand fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-2xl md:bottom-6 md:right-6 " + (open && !min ? "hidden" : "")}
        aria-label="Open AI assistant"
      >
        <motion.span
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute inset-0 rounded-full bg-orange-400 opacity-30"
        />
        <Bot size={26} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="fixed inset-0 z-50 flex flex-col bg-background md:inset-auto md:bottom-6 md:right-6 md:h-[600px] md:w-[380px] md:rounded-3xl md:border md:border-border md:shadow-2xl"
          >
            <div className="bg-gradient-brand flex items-center gap-3 rounded-t-3xl px-4 py-3 text-white">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-white/20">
                <Sparkles size={18} />
              </div>
              <div className="flex-1">
                <p className="font-bold">Nova AI Agent</p>
                <p className="text-[11px] opacity-90">Smart assistant - Real actions</p>
              </div>
              <button onClick={() => setMin(true)} className="grid h-8 w-8 place-items-center rounded-full bg-white/20">
                <Minus size={14} />
              </button>
              <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-full bg-white/20">
                <X size={14} />
              </button>
            </div>

            {!min && (
              <>
                <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
                  {chatMessages.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={"flex " + (m.role === "user" ? "justify-end" : "justify-start")}
                    >
                      <div className="max-w-[85%]">
                        <div className={"whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm " + (m.role === "user" ? "bg-gradient-brand text-white" : "bg-muted text-foreground")}>
                          {m.text}
                        </div>
                        {m.action && m.action.needsConfirm && (
                          <div className="mt-2 flex gap-2">
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={async () => await confirmAgentAction(m.id, m.action!)}
                              className="bg-gradient-brand flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-md"
                            >
                              <Check size={12} /> {m.action.description}
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={() => cancelAction(m.id)}
                              className="flex items-center gap-1 rounded-full border border-border bg-muted px-3 py-1.5 text-xs"
                            >
                              <Ban size={12} /> Cancel
                            </motion.button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {isTyping && (
                    <div className="flex gap-1 px-2">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="h-2 w-2 rounded-full bg-primary"
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  )}
                  {chatMessages.length <= 1 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {QUICK.map((q) => (
                        <button
                          key={q}
                          onClick={() => send(q)}
                          className="glass rounded-full px-3 py-1.5 text-xs"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t border-border p-3">
                  <button
                    onClick={voice.listening ? voice.stop : voice.start}
                    disabled={!voice.supported}
                    className={"grid h-10 w-10 place-items-center rounded-full " + (voice.listening ? "bg-red-600 text-white" : "glass")}
                  >
                    <Mic size={16} className={voice.listening ? "animate-pulse" : ""} />
                  </button>
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") send(); }}
                    placeholder={voice.listening ? "Listening..." : "Try: add samosa to cart"}
                    className="flex-1 rounded-full bg-muted px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() => send()}
                    disabled={!input.trim() || isTyping}
                    className="bg-gradient-brand grid h-10 w-10 place-items-center rounded-full text-white disabled:opacity-40"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
