"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      setError("Invalid email or password.");
    } else {
      window.location.href = callbackUrl;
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
            Welcome back
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-ink-500)" }}>
            Sign in to sync your journal and streak
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card-surface p-6 space-y-4">
          {error && (
            <p className="text-sm text-center py-2 px-3 rounded-lg" style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}>
              {error}
            </p>
          )}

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
            <label className="text-xs font-medium" style={{ color: "var(--color-ink-600)" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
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
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm mt-4" style={{ color: "var(--color-ink-500)" }}>
          No account?{" "}
          <Link href="/signup" className="font-medium" style={{ color: "var(--color-gold-600)" }}>
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
