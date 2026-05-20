"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const data = await res.json() as { error?: string };
      setError(data.error || "Registration failed.");
      setLoading(false);
      return;
    }

    // Auto sign in after registration
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Account created but sign-in failed. Please sign in manually.");
    } else {
      window.location.href = "/";
    }
    setLoading(false);
  }

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center px-4"
      style={{ backgroundColor: "var(--color-parchment-100)" }}
    >
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span style={{ color: "var(--color-gold-500)" }}>✦</span>
            <span className="font-semibold tracking-widest text-sm uppercase" style={{ fontFamily: "var(--font-serif)", color: "var(--color-ink-800)" }}>
              Manna
            </span>
          </Link>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-serif)", color: "var(--color-ink-900)" }}>
            Start your journey
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-ink-500)" }}>
            Free forever. Your journal, synced across devices.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card-surface p-6 space-y-4">
          {error && (
            <p className="text-sm text-center py-2 px-3 rounded-lg" style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}>
              {error}
            </p>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--color-ink-600)" }}>Your name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full text-sm px-4 py-2.5 rounded-xl border outline-none"
              style={{ borderColor: "var(--color-parchment-300)", color: "var(--color-ink-800)" }}
              placeholder="Grace"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--color-ink-600)" }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full text-sm px-4 py-2.5 rounded-xl border outline-none"
              style={{ borderColor: "var(--color-parchment-300)", color: "var(--color-ink-800)" }}
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--color-ink-600)" }}>Password (min 8 characters)</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full text-sm px-4 py-2.5 rounded-xl border outline-none"
              style={{ borderColor: "var(--color-parchment-300)", color: "var(--color-ink-800)" }}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-semibold transition-opacity"
            style={{ backgroundColor: "var(--color-ink-800)", color: "white", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Creating account..." : "Create free account"}
          </button>

          <p className="text-center text-xs" style={{ color: "var(--color-ink-400)" }}>
            By signing up you agree to use this app in the spirit it&apos;s intended — with openness and good faith.
          </p>
        </form>

        <p className="text-center text-sm mt-4" style={{ color: "var(--color-ink-500)" }}>
          Already have an account?{" "}
          <Link href="/login" className="font-medium" style={{ color: "var(--color-gold-600)" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
