import { auth } from "@/auth";
import Link from "next/link";
import JournalClient from "./JournalClient";

export default async function JournalPage() {
  const session = await auth();

  return (
    <div className="min-h-dvh" style={{ backgroundColor: "var(--color-parchment-100)" }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{ backgroundColor: "rgba(247,240,230,0.88)", borderColor: "var(--color-parchment-300)" }}
      >
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span style={{ color: "var(--color-gold-500)" }}>←</span>
            <span className="font-semibold tracking-widest text-sm uppercase" style={{ fontFamily: "var(--font-serif)", color: "var(--color-ink-800)" }}>
              Manna
            </span>
          </Link>
          <h1 className="text-sm font-semibold" style={{ color: "var(--color-ink-700)" }}>
            My Journal
          </h1>
          {session?.user ? (
            <Link href="/api/auth/signout" className="text-xs" style={{ color: "var(--color-ink-500)" }}>
              Sign out
            </Link>
          ) : (
            <Link href="/login" className="text-xs font-medium" style={{ color: "var(--color-gold-600)" }}>
              Sign in
            </Link>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <JournalClient session={session} />
      </main>
    </div>
  );
}
