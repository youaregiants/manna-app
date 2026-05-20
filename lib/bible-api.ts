export interface PassageResult {
  reference: string;
  text: string;
  translationName: string;
  translationId: string;
}

const TRANSLATION_NAMES: Record<string, string> = {
  web: "World English Bible",
  kjv: "King James Version",
  bbe: "Bible in Basic English",
  ylt: "Young's Literal Translation",
};

export async function fetchPassage(
  reference: string,
  translation: string = "web"
): Promise<PassageResult> {
  const encoded = encodeURIComponent(reference);
  const url = `https://bible-api.com/${encoded}?translation=${translation}`;

  const res = await fetch(url, {
    next: { revalidate: 86400 }, // cache for 24h
  });

  if (!res.ok) {
    throw new Error(`Bible API error ${res.status} for "${reference}"`);
  }

  const data = await res.json() as {
    reference: string;
    text: string;
    translation_id: string;
    translation_name: string;
    error?: string;
  };

  if (data.error) {
    throw new Error(`Bible API: ${data.error}`);
  }

  // Clean up excess whitespace
  const text = data.text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return {
    reference: data.reference,
    text,
    translationId: data.translation_id || translation,
    translationName: data.translation_name || TRANSLATION_NAMES[translation] || translation,
  };
}

export { TRANSLATION_OPTIONS } from "@/lib/constants";
