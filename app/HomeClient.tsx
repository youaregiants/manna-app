"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { LANGUAGE_OPTIONS, TRANSLATION_OPTIONS, DENOMINATION_OPTIONS } from "@/lib/constants";
import StreakBadge from "@/components/StreakBadge";
import AskModal from "@/components/AskModal";
import AuthButton from "@/components/AuthButton";
import PremiumBanner from "@/components/PremiumBanner";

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

interface UserInfo {
  name?: string | null;
  email?: string | null;
  isPremium?: boolean;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function SeasonBadge({ label, color }: { label: string; color: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border tracking-wide uppercase"
      style={{ backgroundColor: color + "22", color, borderColor: color + "44" }}
    >
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

function SkeletonCard() {
  return (
    <div className="card-surface p-7">
      <div className="shimmer h-5 w-36 bg-gray-200 rounded mb-3" />
      <div className="shimmer h-4 w-52 bg-gray-100 rounded mb-4" />
      <div className="gold-divider" />
      <div className="space-y-3">
        {[95, 88, 82, 76, 68].map((w, i) => (
          <div key={i} className="shimmer h-4 bg-gray-200 rounded" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

export default function HomeClient({ user }: { user: UserInfo | null }) {
  const [data, setData] = useState<DailyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [lang, setLang] = useState("en");
  const [denom, setDenom] = useState("catholic");
  const [translation, setTranslation] = useState("web");
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToday, setSavedToday] = useState(false);
  const [showAsk, setShowAsk] = useState(false);
  const [largText, setLargeText] = useState(false);

  const fetchDaily = useCallback(async (l = lang, d = denom, t = translation) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/daily?lang=${l}&denom=${d}&translation=${t}`);
      if (!res.ok) throw new Error("Failed to load today's reading.");
      const json = await res.json() as DailyData;
      setData(json);
      // Set seasonal background
      document.body.setAttribute("data-season", json.liturgicalDay.season);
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
    const savedLargeText = localStorage.getItem("manna_large_text") === "1";
    if (savedLang) setLang(savedLang);
    if (savedDenom) setDenom(savedDenom);
    if (savedTranslation) setTranslation(savedTranslation);
    if (savedLargeText) setLargeText(savedLargeText);
    const todayKey = new Date().toISOString().slice(0, 10);
    setSavedToday(localStorage.getItem(`manna_saved_${todayKey}`) === "1");
  }, []);

  useEffect(() => { fetchDaily(); }, [fetchDaily]);

  function apply(l: string, d: string, t: string) {
    localStorage.setItem("manna_lang", l);
    localStorage.setItem("manna_denom", d);
    localStorage.setItem("manna_translation", t);
    setLang(l); setDenom(d); setTranslation(t);
    setShowSettings(false);
    fetchDaily(l, d, t);
  }

  async function handleShare() {
    if (!data) return;
    const text = `📖 ${data.reading.reference} — ${data.reading.gospelTitle}\n\n"${data.reading.text.slice(0, 300)}..."\n\n✦ ${data.interpretation.slice(0, 200)}...\n\nmanna.app`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Manna — Today's Scripture", text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch { /* dismissed */ }
  }

  async function handleSave() {
    if (!data || savedToday) return;
    const todayKey = new Date().toISOString().slice(0, 10);

    // Local save (always)
    const saved = JSON.parse(localStorage.getItem("manna_journal") || "[]") as DailyData[];
    if (!saved.find(s => s.date === todayKey)) {
      saved.unshift(data);
      localStorage.setItem("manna_journal", JSON.stringify(saved.slice(0, 365)));
    }
    localStorage.setItem(`manna_saved_${todayKey}`, "1");

    // Cloud save if logged in
    if (user) {
      fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: todayKey,
          reference: data.reading.reference,
          gospelTitle: data.reading.gospelTitle,
          passageText: data.reading.text,
          interpretation: data.interpretation,
          note: "",
        }),
      }).catch(() => {});
    }

    setSavedToday(true);
  }

  function toggleLargeText() {
    const next = !largText;
    setLargeText(next);
    localStorage.setItem("manna_large_text", next ? "1" : "0");
  }

  const selectedLang = LANGUAGE_OPTIONS.find(l => l.code === lang) ?? LANGUAGE_OPTIONS[0];
  const isPremium = user?.isPremium ?? false;
  const freeTranslations = TRANSLATION_OPTIONS.filter(t => t.tier === "free");
  const premiumTranslations = TRANSLATION_OPTIONS.filter(t => t.tier === "premium");

  return (
    <div className="min-h-dvh flex flex-col">

      {/* Header */}
      <header
        className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{ backgroundColor: "rgba(247,240,230,0.88)", borderColor: "var(--color-parchment-300)" }}
      >
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span style={{ color: "var(--color-gold-500)" }}>✦</span>
            <span className="font-semibold tracking-widest text-sm uppercase" style={{ fontFamily: "var(--font-serif)", color: "var(--color-ink-800)" }}>
              Manna
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/journal"
              className="text-xs font-medium px-2.5 py-1.5 rounded-full border"
              style={{ borderColor: "var(--color-parchment-300)", color: "var(--color-ink-600)" }}
            >
              Journal
            </Link>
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
            <AuthButton user={user} />
          </div>
        </div>

        {/* Settings dropdown */}
        {showSettings && (
          <div
            className="border-t"
            style={{ borderColor: "var(--color-parchment-300)", backgroundColor: "white" }}
          >
            <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">

              {/* Language */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-ink-500)" }}>Language</p>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGE_OPTIONS.map(l => (
                    <button
                      key={l.code}
                      onClick={() => apply(l.code, denom, translation)}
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

              {/* Tradition */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-ink-500)" }}>Tradition</p>
                <div className="flex flex-wrap gap-2">
                  {DENOMINATION_OPTIONS.map(d => (
                    <button
                      key={d.id}
                      onClick={() => apply(lang, d.id, translation)}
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

              {/* Bible version */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-ink-500)" }}>Bible Version</p>
                <div className="flex flex-wrap gap-2">
                  {freeTranslations.map(t => (
                    <button
                      key={t.id}
                      onClick={() => apply(lang, denom, t.id)}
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
                  {premiumTranslations.map(t => (
                    <button
                      key={t.id}
                      onClick={() => isPremium ? apply(lang, denom, t.id) : undefined}
                      disabled={!isPremium}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border"
                      style={{
                        backgroundColor: isPremium && translation === t.id ? "var(--color-ink-800)" : "transparent",
                        color: isPremium && translation === t.id ? "white" : "var(--color-ink-500)",
                        borderColor: "var(--color-parchment-300)",
                        opacity: isPremium ? 1 : 0.55,
                        cursor: isPremium ? "pointer" : "default",
                      }}
                    >
                      {t.label}
                      {!isPremium && <span className="text-[9px] font-bold" style={{ color: "var(--color-gold-500)" }}>PRO</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Large text toggle */}
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-ink-500)" }}>Large text</p>
                <button
                  onClick={toggleLargeText}
                  className="relative w-10 h-5 rounded-full transition-colors"
                  style={{ backgroundColor: largText ? "var(--color-gold-500)" : "var(--color-parchment-300)" }}
                >
                  <span
                    className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm"
                    style={{ transform: largText ? "translateX(1.375rem)" : "translateX(0.125rem)" }}
                  />
                </button>
              </div>

            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 space-y-5">

        {/* Date + season + streak */}
        <div className="fade-up flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-2">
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
          <StreakBadge isLoggedIn={!!user} />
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
              onClick={() => fetchDaily()}
              className="text-sm font-medium px-5 py-2.5 rounded-full text-white"
              style={{ backgroundColor: "var(--color-gold-500)" }}
            >
              Try again
            </button>
          </div>
        ) : data && (
          <>
            {/* Passage card */}
            <div className="card-surface overflow-hidden fade-up fade-up-delay-1">
              {/* Season accent bar */}
              <div className="season-accent h-1 w-full" />
              <div className="p-7">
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

                <blockquote
                  className="scripture-text whitespace-pre-line"
                  style={{ fontSize: largText ? "clamp(1.2rem, 2.8vw, 1.45rem)" : undefined }}
                >
                  {data.reading.text}
                </blockquote>
              </div>
            </div>

            {/* Reflection card */}
            <div className="card-surface p-7 fade-up fade-up-delay-2">
              <div className="flex items-center gap-2 mb-4">
                <span style={{ color: "var(--color-gold-500)", fontSize: "0.75rem" }}>✦</span>
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-ink-500)" }}>
                  Today&apos;s Reflection
                </h2>
              </div>
              <p
                className="reflection-text"
                style={{ fontSize: largText ? "clamp(1.05rem, 2.2vw, 1.15rem)" : undefined }}
              >
                {data.interpretation}
              </p>

              {/* Ask button */}
              <button
                onClick={() => setShowAsk(true)}
                className="mt-5 flex items-center gap-2 text-xs font-medium px-4 py-2 rounded-full border transition-colors"
                style={{
                  borderColor: "var(--color-gold-500)",
                  color: "var(--color-gold-600)",
                  backgroundColor: "transparent",
                }}
              >
                <span>💬</span>
                Ask about this passage
              </button>
            </div>

            {/* Premium banner (non-premium only) */}
            {!isPremium && (
              <div className="fade-up fade-up-delay-3">
                <PremiumBanner isLoggedIn={!!user} isPremium={isPremium} />
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 fade-up fade-up-delay-3">
              <button
                onClick={handleShare}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium border transition-all active:scale-95"
                style={{ backgroundColor: "white", color: "var(--color-ink-700)", borderColor: "var(--color-parchment-300)" }}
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
                {savedToday ? "Saved" : "Save to Journal"}
              </button>
            </div>

            <p className="text-center text-xs pb-2 fade-up fade-up-delay-4" style={{ color: "var(--color-ink-300)" }}>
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
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ fontFamily: "var(--font-serif)", color: "var(--color-ink-500)" }}>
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
          {!user && (
            <div className="flex gap-3 text-xs">
              <Link href="/signup" className="font-medium" style={{ color: "var(--color-gold-600)" }}>Create account</Link>
              <span style={{ color: "var(--color-ink-300)" }}>·</span>
              <Link href="/login" style={{ color: "var(--color-ink-500)" }}>Sign in</Link>
            </div>
          )}
        </div>
      </footer>

      {/* Ask Modal */}
      {data && (
        <AskModal
          isOpen={showAsk}
          onClose={() => setShowAsk(false)}
          reference={data.reading.reference}
          gospelTitle={data.reading.gospelTitle}
          passageText={data.reading.text}
          seasonLabel={data.liturgicalDay.seasonLabel}
        />
      )}
    </div>
  );
}
