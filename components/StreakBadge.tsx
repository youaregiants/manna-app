"use client";

import { useEffect, useState } from "react";

interface StreakBadgeProps {
  isLoggedIn?: boolean;
}

const MILESTONES = [7, 14, 30, 60, 100, 365];

export default function StreakBadge({ isLoggedIn }: StreakBadgeProps) {
  const [streak, setStreak] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const lastVisit = localStorage.getItem("manna_last_visit");
    const stored = parseInt(localStorage.getItem("manna_streak") || "0", 10);

    let newStreak = stored;
    if (lastVisit !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (lastVisit === yesterday) {
        newStreak = stored + 1;
      } else if (!lastVisit) {
        newStreak = 1;
      } else {
        newStreak = 1; // streak broken
      }
      localStorage.setItem("manna_streak", String(newStreak));
      localStorage.setItem("manna_last_visit", today);
    }

    setStreak(newStreak);

    if (MILESTONES.includes(newStreak) && lastVisit !== today) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 4000);
    }

    // Sync with server if logged in
    if (isLoggedIn) {
      fetch("/api/streak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ today }),
      }).then(r => r.json()).then(data => {
        if (data.streak) {
          setStreak(data.streak);
          localStorage.setItem("manna_streak", String(data.streak));
        }
      }).catch(() => {});
    }
  }, [isLoggedIn]);

  if (streak === 0) return null;

  return (
    <div className="relative">
      <div
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
        style={{
          backgroundColor: streak >= 30 ? "#fef3c7" : streak >= 7 ? "#fff7ed" : "var(--color-parchment-200)",
          color: streak >= 30 ? "#92400e" : streak >= 7 ? "#c2410c" : "var(--color-ink-600)",
        }}
      >
        <span>{streak >= 30 ? "🔥" : streak >= 7 ? "✨" : "📖"}</span>
        <span>{streak} day{streak !== 1 ? "s" : ""}</span>
      </div>

      {showCelebration && (
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium shadow-lg"
          style={{
            backgroundColor: "var(--color-gold-500)",
            color: "white",
            animation: "fadeUp 0.3s ease-out",
          }}
        >
          🎉 {streak}-day streak! Keep going!
        </div>
      )}
    </div>
  );
}
