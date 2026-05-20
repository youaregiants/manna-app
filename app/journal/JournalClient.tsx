"use client";

import { useState, useEffect } from "react";
import type { Session } from "next-auth";
import Link from "next/link";

interface JournalEntry {
  date: string;
  reference?: string;
  gospel_title?: string;
  gospelTitle?: string;
  passage_text?: string;
  passageText?: string;
  interpretation?: string;
  note: string;
}

interface JournalClientProps {
  session: Session | null;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
}

export default function JournalClient({ session }: JournalClientProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editNote, setEditNote] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      // Load from cloud
      fetch("/api/journal")
        .then(r => r.json())
        .then((d: { entries: JournalEntry[] }) => {
          setEntries(d.entries || []);
          const notes: Record<string, string> = {};
          d.entries?.forEach((e: JournalEntry) => { notes[e.date] = e.note || ""; });
          setEditNote(notes);
        })
        .catch(() => loadLocal())
        .finally(() => setLoading(false));
    } else {
      loadLocal();
    }
  }, [session]);

  function loadLocal() {
    const saved = JSON.parse(localStorage.getItem("manna_journal") || "[]") as JournalEntry[];
    setEntries(saved);
    const notes: Record<string, string> = {};
    saved.forEach(e => { notes[e.date] = e.note || ""; });
    setEditNote(notes);
    setLoading(false);
  }

  async function saveNote(date: string) {
    const note = editNote[date] ?? "";
    setSaving(date);

    if (session?.user) {
      await fetch("/api/journal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, note }),
      });
    } else {
      const saved = JSON.parse(localStorage.getItem("manna_journal") || "[]") as JournalEntry[];
      const idx = saved.findIndex(e => e.date === date);
      if (idx >= 0) saved[idx].note = note;
      localStorage.setItem("manna_journal", JSON.stringify(saved));
    }

    setEntries(prev => prev.map(e => e.date === date ? { ...e, note } : e));
    setSaving(null);
  }

  if (loading) {
    return (
      <div className="space-y-3 pt-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="card-surface p-5 shimmer">
            <div className="h-4 w-32 bg-gray-200 rounded mb-2" />
            <div className="h-3 w-48 bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-4">📖</p>
        <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: "var(--font-serif)", color: "var(--color-ink-800)" }}>
          Your journal is empty
        </h2>
        <p className="text-sm mb-6" style={{ color: "var(--color-ink-500)" }}>
          Save today&apos;s passage from the home screen to start your journal.
        </p>
        <Link
          href="/"
          className="inline-block text-sm font-medium px-5 py-2.5 rounded-full text-white"
          style={{ backgroundColor: "var(--color-gold-500)" }}
        >
          Read today&apos;s passage →
        </Link>
        {!session?.user && (
          <p className="text-xs mt-6" style={{ color: "var(--color-ink-400)" }}>
            <Link href="/signup" className="underline">Sign up</Link> to sync your journal across devices.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!session?.user && (
        <div
          className="rounded-xl p-3 text-center text-xs"
          style={{ backgroundColor: "var(--color-parchment-200)", color: "var(--color-ink-600)" }}
        >
          <Link href="/signup" className="font-medium underline" style={{ color: "var(--color-gold-600)" }}>
            Create a free account
          </Link>{" "}
          to sync your journal across all devices.
        </div>
      )}

      <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>
        {entries.length} saved {entries.length === 1 ? "entry" : "entries"}
      </p>

      {entries.map(entry => {
        const isOpen = expanded === entry.date;
        const title = entry.gospel_title || entry.gospelTitle || "";
        const ref = entry.reference || "";
        const note = editNote[entry.date] ?? entry.note ?? "";

        return (
          <div key={entry.date} className="card-surface overflow-hidden">
            <button
              onClick={() => setExpanded(isOpen ? null : entry.date)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
            >
              <div>
                <p className="text-xs font-medium mb-0.5" style={{ color: "var(--color-gold-600)", fontFamily: "var(--font-serif)" }}>
                  {ref}
                </p>
                <p className="text-sm font-semibold" style={{ color: "var(--color-ink-800)", fontFamily: "var(--font-serif)" }}>
                  {title}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-ink-400)" }}>
                  {formatDate(entry.date)}
                  {entry.note && " · Has note"}
                </p>
              </div>
              <span style={{ color: "var(--color-ink-400)" }}>{isOpen ? "▲" : "▼"}</span>
            </button>

            {isOpen && (
              <div className="px-5 pb-5 space-y-4 border-t" style={{ borderColor: "var(--color-parchment-200)" }}>
                {(entry.passage_text || entry.passageText) && (
                  <blockquote
                    className="pt-4 text-sm leading-relaxed"
                    style={{ fontFamily: "var(--font-serif)", color: "var(--color-ink-700)" }}
                  >
                    {(entry.passage_text || entry.passageText || "").slice(0, 400)}
                    {(entry.passage_text || entry.passageText || "").length > 400 && "…"}
                  </blockquote>
                )}

                {entry.interpretation && (
                  <p className="text-sm italic leading-relaxed" style={{ color: "var(--color-ink-500)" }}>
                    {entry.interpretation.slice(0, 300)}…
                  </p>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-ink-500)" }}>
                    My notes
                  </p>
                  <textarea
                    value={note}
                    onChange={e => setEditNote(n => ({ ...n, [entry.date]: e.target.value }))}
                    placeholder="Add your reflection, prayer, or thoughts for this day..."
                    rows={3}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border outline-none resize-none"
                    style={{
                      borderColor: "var(--color-parchment-300)",
                      color: "var(--color-ink-800)",
                      backgroundColor: "var(--color-parchment-50)",
                      fontFamily: "var(--font-sans)",
                    }}
                  />
                  <button
                    onClick={() => saveNote(entry.date)}
                    disabled={saving === entry.date}
                    className="text-xs font-medium px-4 py-2 rounded-full"
                    style={{ backgroundColor: "var(--color-ink-800)", color: "white", opacity: saving === entry.date ? 0.7 : 1 }}
                  >
                    {saving === entry.date ? "Saving..." : "Save note"}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
