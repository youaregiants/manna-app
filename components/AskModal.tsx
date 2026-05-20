"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AskModalProps {
  isOpen: boolean;
  onClose: () => void;
  reference: string;
  gospelTitle: string;
  passageText: string;
  seasonLabel: string;
}

export default function AskModal({
  isOpen, onClose, reference, gospelTitle, passageText, seasonLabel,
}: AskModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMessages([]);
      setInput("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    const next: Message[] = [...messages, { role: "user", content: q }];
    setMessages(next);
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference,
          gospelTitle,
          passageText,
          seasonLabel,
          question: q,
          history: next.slice(-8), // last 8 messages for context
        }),
      });
      const data = await res.json() as { answer?: string; error?: string };
      if (data.answer) {
        setMessages(m => [...m, { role: "assistant", content: data.answer! }]);
      }
    } catch {
      setMessages(m => [...m, { role: "assistant", content: "Sorry, I couldn't get a response. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-2xl mx-auto flex flex-col rounded-t-2xl sm:rounded-2xl overflow-hidden"
        style={{
          backgroundColor: "white",
          maxHeight: "85dvh",
          boxShadow: "0 -4px 32px rgba(0,0,0,0.15)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: "var(--color-parchment-300)" }}
        >
          <div>
            <h3 className="font-semibold text-sm" style={{ color: "var(--color-ink-800)", fontFamily: "var(--font-serif)" }}>
              Ask about this passage
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-ink-500)" }}>
              {reference} — {gospelTitle}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full"
            style={{ backgroundColor: "var(--color-parchment-200)", color: "var(--color-ink-600)" }}
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <p className="text-2xl mb-2">💬</p>
              <p className="text-sm" style={{ color: "var(--color-ink-500)" }}>
                Ask anything about today&apos;s passage — context, meaning, history, or how it applies to your life.
              </p>
              <div className="mt-5 flex flex-wrap gap-2 justify-center">
                {[
                  "What is the historical context?",
                  "How does this apply to my life today?",
                  "What does this mean for my faith?",
                  "Are there other passages that relate?",
                ].map(suggestion => (
                  <button
                    key={suggestion}
                    onClick={() => { setInput(suggestion); inputRef.current?.focus(); }}
                    className="text-xs px-3 py-1.5 rounded-full border"
                    style={{ borderColor: "var(--color-parchment-300)", color: "var(--color-ink-600)" }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
                style={{
                  backgroundColor: m.role === "user" ? "var(--color-ink-800)" : "var(--color-parchment-100)",
                  color: m.role === "user" ? "white" : "var(--color-ink-800)",
                  borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  fontFamily: m.role === "assistant" ? "var(--font-serif)" : undefined,
                }}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl" style={{ backgroundColor: "var(--color-parchment-100)" }}>
                <div className="flex gap-1 items-center h-4">
                  {[0, 0.2, 0.4].map(d => (
                    <div
                      key={d}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: "var(--color-ink-400)",
                        animation: `shimmer 1.2s ${d}s ease-in-out infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div
          className="px-4 py-3 border-t flex gap-2"
          style={{ borderColor: "var(--color-parchment-300)" }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask a question..."
            className="flex-1 text-sm px-4 py-2.5 rounded-full border outline-none"
            style={{
              borderColor: "var(--color-parchment-300)",
              backgroundColor: "var(--color-parchment-50)",
              color: "var(--color-ink-800)",
            }}
          />
          <button
            onClick={send}
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-opacity"
            style={{
              backgroundColor: "var(--color-gold-500)",
              color: "white",
              opacity: !input.trim() || loading ? 0.5 : 1,
            }}
          >
            <svg className="w-4 h-4 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
