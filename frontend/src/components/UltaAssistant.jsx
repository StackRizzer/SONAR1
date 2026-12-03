import React, { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles, ArrowUpRight, MessageSquare } from "lucide-react";
import { apiRequest } from "../api/client";

const INITIAL_MESSAGE = {
  role: "assistant",
  text:
    "Hello! I'm ULTA, your AI guide by PROJECT:ULTA.\n\n" +
    "Ask me anything about free courses, .edu verification, expiring deals, or how SONAR's ML Engine works.",
  offers: [],
  quickReplies: [
    "Show all free courses",
    "How does the ML Engine work?",
    "How is the 0-100 legitimacy score calculated?",
    "No .edu email — how to claim?",
  ],
};

export default function UltaAssistant({ isOpen, setIsOpen }) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: clean }]);
    setLoading(true);

    try {
      const res = await apiRequest("/ulta/chat", {
        method: "POST",
        body: JSON.stringify({ message: clean }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.reply,
          offers: res.suggested_offers || [],
          quickReplies: res.quick_replies || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I couldn't reach the ULTA AI backend right now. Make sure the Python server is running on port 8000.",
          offers: [],
          quickReplies: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-xl border border-zinc-700/40 dark:border-zinc-300/40 hover:scale-[1.02] active:scale-95 transition"
          aria-label="Open ULTA AI Help"
        >
          <Bot className="w-5 h-5" />
          <span className="font-display font-semibold text-sm tracking-wide">Ask ULTA</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </button>
      )}

      {/* Responsive Chat Panel (Full screen on mobile, docked console on desktop) */}
      {isOpen && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-5 sm:right-5 z-50 w-full h-[100dvh] sm:w-[420px] sm:h-[600px] sm:max-h-[85vh] bg-white dark:bg-zinc-950 sm:rounded-2xl border-0 sm:border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/70 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-display font-bold text-sm tracking-wider text-zinc-900 dark:text-white">
                    ULTA AI
                  </h3>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                    ONLINE
                  </span>
                </div>
                <p className="font-mono text-[10px] text-zinc-500">
                  Student Course &amp; Offer Guide
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition"
              aria-label="Close ULTA AI"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line break-words ${
                    msg.role === "user"
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 rounded-br-sm"
                      : "bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {/* Live Recommended Offer Cards inside Chat */}
                {msg.offers && msg.offers.length > 0 && (
                  <div className="w-full max-w-[92%] mt-2 space-y-1.5">
                    {msg.offers.map((offer) => (
                      <a
                        key={offer.id}
                        href={offer.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-xs text-zinc-900 dark:text-white truncate">
                            {offer.title}
                          </p>
                          <p className="font-mono text-[10px] text-zinc-500">
                            {offer.provider} ·{" "}
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              {offer.is_free ? "FREE" : `${offer.discount_percent}% OFF`}
                            </span>
                          </p>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}

                {/* Quick Reply Chips on Latest Assistant Message */}
                {msg.role === "assistant" &&
                  idx === messages.length - 1 &&
                  msg.quickReplies?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {msg.quickReplies.map((qr) => (
                        <button
                          key={qr}
                          onClick={() => sendMessage(qr)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 transition"
                        >
                          <Sparkles className="w-3 h-3 opacity-60" />
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                <MessageSquare className="w-3.5 h-3.5 animate-pulse" />
                ULTA is analyzing live offers...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar (16px font on mobile prevents iOS Safari auto-zoom) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ULTA about free courses..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-base sm:text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 disabled:opacity-40 transition shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}