// Shared constants — safe for client and server

export const LANGUAGE_OPTIONS = [
  { code: "en",  label: "English",    flag: "🇺🇸" },
  { code: "es",  label: "Español",    flag: "🇲🇽" },
  { code: "ko",  label: "한국어",      flag: "🇰🇷" },
  { code: "pt",  label: "Português",  flag: "🇧🇷" },
  { code: "fr",  label: "Français",   flag: "🇫🇷" },
  { code: "tl",  label: "Tagalog",    flag: "🇵🇭" },
  { code: "ceb", label: "Cebuano",    flag: "🇵🇭" },
  { code: "vi",  label: "Tiếng Việt", flag: "🇻🇳" },
  { code: "zh",  label: "中文",        flag: "🇨🇳" },
] as const;

export type LangCode = typeof LANGUAGE_OPTIONS[number]["code"];

export const LANGUAGE_NAMES: Record<string, string> = {
  en:  "English",
  es:  "Spanish",
  ko:  "Korean",
  pt:  "Portuguese (Brazilian)",
  fr:  "French",
  tl:  "Tagalog (Filipino)",
  ceb: "Cebuano (Bisaya)",
  vi:  "Vietnamese",
  zh:  "Chinese (Simplified)",
};

export const TRANSLATION_OPTIONS = [
  { id: "web",   label: "World English Bible",        tier: "free" },
  { id: "kjv",   label: "King James Version",         tier: "free" },
  { id: "bbe",   label: "Bible in Basic English",     tier: "free" },
  { id: "niv",   label: "New International Version",  tier: "premium" },
  { id: "esv",   label: "English Standard Version",   tier: "premium" },
  { id: "nabre", label: "New American Bible (NABRE)", tier: "premium" },
  { id: "nkjv",  label: "New King James Version",     tier: "premium" },
  { id: "nrsv",  label: "New Revised Standard",       tier: "premium" },
] as const;

export const DENOMINATION_OPTIONS = [
  { id: "catholic",    label: "Catholic",             notes: "Roman Rite Lectionary" },
  { id: "protestant",  label: "Protestant",           notes: "Revised Common Lectionary" },
  { id: "evangelical", label: "Evangelical",          notes: "Thematic daily readings" },
  { id: "presbyterian",label: "Presbyterian",         notes: "Reformed, RCL-based" },
  { id: "anglican",    label: "Anglican / Episcopal", notes: "Book of Common Prayer cycle" },
  { id: "lutheran",    label: "Lutheran",             notes: "LBW / ELW Lectionary" },
  { id: "orthodox",    label: "Eastern Orthodox",     notes: "Byzantine calendar" },
  { id: "methodist",   label: "Methodist / Wesleyan", notes: "United Methodist lectionary" },
] as const;

export type DenominationId = typeof DENOMINATION_OPTIONS[number]["id"];
