"use client";

import Link from "next/link";

interface AuthButtonProps {
  user?: { name?: string | null; email?: string | null; isPremium?: boolean } | null;
}

export default function AuthButton({ user }: AuthButtonProps) {
  if (!user) {
    return (
      <Link
        href="/login"
        className="text-xs font-medium px-3 py-1.5 rounded-full border transition-colors"
        style={{
          borderColor: "var(--color-parchment-300)",
          color: "var(--color-ink-700)",
        }}
      >
        Sign in
      </Link>
    );
  }

  const initials = (user.name || user.email || "?")
    .split(" ")
    .map(w => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Link href="/journal" className="flex items-center gap-2">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
        style={{
          backgroundColor: (user as { isPremium?: boolean }).isPremium ? "var(--color-gold-500)" : "var(--color-ink-800)",
          color: "white",
        }}
      >
        {initials}
      </div>
      {(user as { isPremium?: boolean }).isPremium && (
        <span className="text-[10px] font-bold" style={{ color: "var(--color-gold-500)" }}>✦</span>
      )}
    </Link>
  );
}
