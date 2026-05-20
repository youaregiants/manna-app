// Shared constants safe for both client and server

export const LANGUAGE_OPTIONS = [
  { code: "en", label: "English",    flag: "🇺🇸" },
  { code: "es", label: "Español",    flag: "🇲🇽" },
  { code: "ko", label: "한국어",      flag: "🇰🇷" },
  { code: "pt", label: "Português",  flag: "🇧🇷" },
  { code: "fr", label: "Français",   flag: "🇫🇷" },
  { code: "tl", label: "Filipino",   flag: "🇵🇭" },
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
] as const;

export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  ko: "Korean",
  pt: "Portuguese",
  fr: "French",
  tl: "Filipino (Tagalog)",
  vi: "Vietnamese",
};

export const TRANSLATION_OPTIONS = [
  { id: "web",   label: "World English Bible",       tier: "free" },
  { id: "kjv",   label: "King James Version",        tier: "free" },
  { id: "bbe",   label: "Bible in Basic English",    tier: "free" },
  { id: "niv",   label: "New International Version", tier: "premium" },
  { id: "esv",   label: "English Standard Version",  tier: "premium" },
  { id: "nabre", label: "New American Bible (NABRE)", tier: "premium" },
  { id: "nkjv",  label: "New King James Version",    tier: "premium" },
] as const;

export const DENOMINATION_OPTIONS = [
  { id: "catholic",    label: "Catholic" },
  { id: "protestant",  label: "Protestant" },
  { id: "evangelical", label: "Evangelical" },
] as const;
