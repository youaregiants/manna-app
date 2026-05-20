"use client";

import { useState, useEffect, useCallback } from "react";
import { LANGUAGE_OPTIONS, TRANSLATION_OPTIONS, DENOMINATION_OPTIONS } from "@/lib/constants";

interface LiturgicalDay {
  season: string;
  seasonLabel: string;
  seasonColor: string;
  year: string;
  week: number;
  isHolyDay: boolean;
  holyDayName?: string;
}

interface DailyData {
  date: string;
  liturgicalDay: LiturgicalDay;
  reading: {
    reference: string;
    gospelTitle: string;
    text: string;
    translationId: string;
    translationName: string;
  };
  interpretation: string;
  lang: string;
  denomination: string;
}


function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function SeasonBadge({ label, color }: { label: string; color: string }) {
  return (
    <span
      style={{ backgroundColor: color + "22", color, borderColor: color + "44" }}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border tracking-wide uppercase"
    >
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

function SkeletonCard() {
  return (
    <div className="card-surface p-7 fade-up">
      <div className="shimmer h-5 w-32 bg-gray-200 rounded mb-4" />
      <div className="gold-divider" />
      <div className="space-y-3">
        {[100, 90, 85, 80, 70].map((w, i) => (
          <div key={i} className="shimmer h-4 bg-gray-200 rounded" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<DailyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [lang, setLang] = useState("en");
  const [denom, setDenom] = useState("catholic");
  const [translation, setTranslation] = useState("web");
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToday, setSavedToday] = useState(false);

  const fetchDaily = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/daily?lang=${lang}&denom=${denom}&translation=${translation}`);
      if (!res.ok) throw new Error("Failed to load today's reading.");
      const json = await res.json() as DailyData;
      setData(json);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [lang, denom, translation]);

  useEffect(() => {
    const savedLang = localStorage.getItem("manna_lang");
    const savedDenom = localStorage.getItem("manna_denom");
    const savedTranslation = localStorage.getItem("manna_translation");
    if (savedLang) setLang(savedLang);
    if (savedDenom) setDenom(savedDenom);
    if (savedTranslation) setTranslation(savedTranslation);
    const todayKey = new Date().toISOString().slice(0, 10);
    setSavedToday(localStorage.getItem(`manna_saved_${todayKey}`) === "1");
  }, []);

  useEffect(() => {
    fetchDaily();
  }, [fetchDaily]);

  function handleLangChange(l: string) {
    setLang(l);
    localStorage.setItem("manna_lang", l);
  }

  function handleDenomChange(d: string) {
    setDenom(d);
    localStorage.setItem("manna_denom", d);
  }

  function handleTranslationChange(t: string) {
    setTranslation(t);
    localStorage.setItem("manna_translation", t);
  }

  async function handleShare() {
    if (!data) return;
    const text = `📖 ${data.reading.reference}\n"${data.reading.text.slice(0, 200)}..."\n\n${data.interpretation.slice(0, 200)}...\n\n— Manna Daily Scripture`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Manna — Today's Scripture", text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch { /* share cancelled */ }
  }

  function handleSave() {
    if (!data) return;
    const todayKey = new Date().toISOString().slice(0, 10);
    const saved = JSON.parse(localStorage.getItem("manna_journal") || "[]") as DailyData[];
    if (!saved.find(s => s.date === todayKey)) {
      saved.unshift(data);
      localStorage.setItem("manna_journal", JSON.stringify(saved.slice(0, 365)));
    }
    localStorage.setItem(`manna_saved_${todayKey}`, "1");
    setSavedToday(true);
  }

  const selectedLang = LANGUAGE_OPTIONS.find(l => l.code === lang) ?? LANGUAGE_OPTIONS[0];

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: "var(--color-parchment-100)" }}>

      {/* Header */}
      <header
        className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{ backgroundColor: "rgba(247,240,230,0.88)", borderColor: "var(--color-parchment-300)" }}
      >
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg" style={{ color: "var(--color-gold-500)" }}>✦</span>
            <span
              className="font-semibold tracking-widest text-sm uppercase"
              style={{ color: "var(--color-ink-800)", fontFamily: "var(--font-serif)" }}
            >
              Manna
            </span>
          </div>
          <button
            onClick={() => setShowSettings(s => !s)}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors"
            style={{
              backgroundColor: showSettings ? "var(--color-gold-500)" : "transparent",
              color: showSettings ? "white" : "var(--color-ink-700)",
              borderColor: "var(--color-parchment-300)",
            }}
          >
            {selectedLang.flag} {selectedLang.label}
            <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {showSettings && (
          <div className="border-t" style={{ borderColor: "var(--color-parchment-300)", backgroundColor: "white" }}>
            <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-ink-500)" }}>
                  Language
                </p>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGE_OPTIONS.map(l => (
                    <button
                      key={l.code}
                      onClick={() => { handleLangChange(l.code); setShowSettings(false); }}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors"
                      style={{
                        backgroundColor: lang === l.code ? "var(--color-gold-500)" : "transparent",
                        color: lang === l.code ? "white" : "var(--color-ink-700)",
                        borderColor: lang === l.code ? "var(--color-gold-500)" : "var(--color-parchment-300)",
                      }}
                    >
                      {l.flag} {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-ink-500)" }}>
                  Tradition
                </p>
                <div className="flex flex-wrap gap-2">
                  {DENOMINATION_OPTIONS.map(d => (
                    <button
                      key={d.id}
                      onClick={() => { handleDenomChange(d.id); setShowSettings(false); }}
                      className="text-xs px-3 py-1.5 rounded-full border transition-colors"
                      style={{
                        backgroundColor: denom === d.id ? "var(--color-ink-800)" : "transparent",
                        color: denom === d.id ? "white" : "var(--color-ink-700)",
                        borderColor: denom === d.id ? "var(--color-ink-800)" : "var(--color-parchment-300)",
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-ink-500)" }}>
                  Bible Version
                </p>
                <div className="flex flex-wrap gap-2">
                  {TRANSLATION_OPTIONS.filter(t => t.tier === "free").map(t => (
                    <button
                      key={t.id}
                      onClick={() => { handleTranslationChange(t.id); setShowSettings(false); }}
                      className="text-xs px-3 py-1.5 rounded-full border transition-colors"
                      style={{
                        backgroundColor: translation === t.id ? "var(--color-ink-800)" : "transparent",
                        color: translation === t.id ? "white" : "var(--color-ink-700)",
                        borderColor: translation === t.id ? "var(--color-ink-800)" : "var(--color-parchment-300)",
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                  {TRANSLATION_OPTIONS.filter(t => t.tier === "premium").map(t => (
                    <button
                      key={t.id}
                      disabled
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border opacity-50 cursor-not-allowed"
                      style={{ borderColor: "var(--color-parchment-300)", color: "var(--color-ink-500)" }}
                    >
                      {t.label}
                      <span className="text-[10px] font-bold" style={{ color: "var(--color-gold-500)" }}>PRO</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}
      </header>

      {/* Content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-5">

        {/* Date + Season */}
        <div className="fade-up space-y-2">
          <p className="text-xs font-medium" style={{ color: "var(--color-ink-500)" }}>
            {data
              ? formatDate(data.date)
              : new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
          {data && (
            <SeasonBadge
              label={data.liturgicalDay.isHolyDay ? (data.liturgicalDay.holyDayName ?? data.liturgicalDay.seasonLabel) : data.liturgicalDay.seasonLabel}
              color={data.liturgicalDay.seasonColor}
            />
          )}
        </div>

        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : error ? (
          <div className="card-surface p-10 text-center fade-up">
            <p className="mb-4 text-sm" style={{ color: "var(--color-ink-500)" }}>{error}</p>
            <button
              onClick={fetchDaily}
              className="text-sm font-medium px-5 py-2.5 rounded-full text-white"
              style={{ backgroundColor: "var(--color-gold-500)" }}
            >
              Try again
            </button>
          </div>
        ) : data && (
          <>
            {/* Passage card */}
            <div className="card-surface p-7 fade-up fade-up-delay-1">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold mb-0.5" style={{ color: "var(--color-gold-600)", fontFamily: "var(--font-serif)", letterSpacing: "0.05em" }}>
                    {data.reading.reference}
                  </p>
                  <h1 className="text-lg font-semibold leading-snug" style={{ color: "var(--color-ink-900)", fontFamily: "var(--font-serif)" }}>
                    {data.reading.gospelTitle}
                  </h1>
                </div>
                <span
                  className="shrink-0 text-[10px] font-bold px-2 py-1 rounded tracking-widest uppercase"
                  style={{ backgroundColor: "var(--color-parchment-200)", color: "var(--color-ink-500)" }}
                >
                  {data.reading.translationId}
                </span>
              </div>

              <div className="gold-divider" />

              <blockquote className="scripture-text whitespace-pre-line">
                {data.reading.text}
              </blockquote>
            </div>

            {/* Reflection card */}
            <div className="card-surface p-7 fade-up fade-up-delay-2">
              <div className="flex items-center gap-2 mb-4">
                <span style={{ color: "var(--color-gold-500)", fontSize: "0.75rem" }}>✦</span>
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-ink-500)" }}>
                  Today&apos;s Reflection
                </h2>
              </div>
              <p className="reflection-text">{data.interpretation}</p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 fade-up fade-up-delay-3">
              <button
                onClick={handleShare}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium border transition-all active:scale-95"
                style={{
                  backgroundColor: "white",
                  color: "var(--color-ink-700)",
                  borderColor: "var(--color-parchment-300)",
                }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                  />
                </svg>
                {copied ? "Copied!" : "Share"}
              </button>

              <button
                onClick={handleSave}
                disabled={savedToday}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all active:scale-95"
                style={{
                  backgroundColor: savedToday ? "var(--color-parchment-200)" : "var(--color-ink-800)",
                  color: savedToday ? "var(--color-ink-500)" : "white",
                }}
              >
                <svg className="w-4 h-4" fill={savedToday ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                  />
                </svg>
                {savedToday ? "Saved to Journal" : "Save to Journal"}
              </button>
            </div>

            <p className="text-center text-xs pb-2" style={{ color: "var(--color-ink-300)" }}>
              {DENOMINATION_OPTIONS.find(d => d.id === denom)?.label} Lectionary · Year {data.liturgicalDay.year}
            </p>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t py-8 mt-4" style={{ borderColor: "var(--color-parchment-300)" }}>
        <div className="max-w-2xl mx-auto px-4 flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2">
            <span style={{ color: "var(--color-gold-500)" }}>✦</span>
            <span
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: "var(--color-ink-400)", fontFamily: "var(--font-serif)" }}
            >
              Manna
            </span>
          </div>
          <p className="text-xs max-w-xs" style={{ color: "var(--color-ink-300)" }}>
            Daily bread from the Word. Free forever, always ad-free.
          </p>
          <button
            onClick={() => alert("Donation flow coming soon — thank you for your generosity!")}
            className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-full border transition-colors hover:bg-amber-50"
            style={{ borderColor: "var(--color-gold-500)", color: "var(--color-gold-600)" }}
          >
            ☕ Buy me a coffee
          </button>
          <p className="text-xs mt-1" style={{ color: "var(--color-ink-300)" }}>
            <strong style={{ color: "var(--color-gold-600)" }}>Manna Premium</strong> · $5/mo · Unlimited journal · All Bible versions · Offline mode
          </p>
        </div>
      </footer>
    </div>
  );
}
