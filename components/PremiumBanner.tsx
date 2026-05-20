"use client";

import { useState } from "react";

interface PremiumBannerProps {
  isLoggedIn: boolean;
  isPremium: boolean;
}

export default function PremiumBanner({ isLoggedIn, isPremium }: PremiumBannerProps) {
  const [loading, setLoading] = useState(false);

  if (isPremium) return null;

  async function upgrade() {
    if (!isLoggedIn) {
      window.location.href = "/signup?next=premium";
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: window.location.origin }),
      });
      const data = await res.json() as { url?: string; error?: string };
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Stripe not yet configured. Check back soon!");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="rounded-xl p-4 flex items-center justify-between gap-3"
      style={{
        background: "linear-gradient(135deg, #1a1f4e 0%, #2d3375 100%)",
        color: "white",
      }}
    >
      <div>
        <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--color-gold-400)" }}>
          Manna Premium
        </p>
        <p className="text-xs mt-0.5 opacity-80">
          All Bible versions · Cloud journal · Unlimited AI chat
        </p>
      </div>
      <button
        onClick={upgrade}
        disabled={loading}
        className="shrink-0 text-xs font-semibold px-3 py-2 rounded-lg transition-opacity"
        style={{ backgroundColor: "var(--color-gold-400)", color: "#1a1f4e" }}
      >
        {loading ? "..." : "$5 / mo"}
      </button>
    </div>
  );
}
