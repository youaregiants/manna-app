import Anthropic from "@anthropic-ai/sdk";
import { LANGUAGE_NAMES } from "@/lib/constants";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface GenerateInterpretationParams {
  reference: string;
  passageText: string;
  gospelTitle: string;
  seasonLabel: string;
  language: string;
  denomination: string;
}

export async function generateInterpretation(params: GenerateInterpretationParams): Promise<string> {
  const { reference, passageText, gospelTitle, seasonLabel, language, denomination } = params;

  const langName = LANGUAGE_NAMES[language] || "English";
  const denLabel = denomination === "catholic" ? "Catholic" : denomination === "protestant" ? "Protestant/Reformed" : "Christian";

  const prompt = `You are a warm, wise spiritual companion writing daily reflections for the Manna app — a daily scripture app for ${denLabel} Christians around the world.

Today's scripture:
${reference} — "${gospelTitle}"
${seasonLabel}

Full passage:
"""
${passageText.slice(0, 2000)}
"""

Write a reflection in ${langName} that is:
- 4–5 sentences, warmly personal and direct (never preachy)
- Connects this ancient passage to real, everyday modern life — the commute, the family meal, the difficult coworker, the quiet moment of doubt
- Offers genuine comfort, inspiration, or a gentle, curious challenge for the day ahead
- Ends with a single open question or brief invitation to act — something the reader can carry with them today
- Feels like a letter from a trusted friend who happens to be deeply rooted in faith

Do NOT begin with "In this passage" or any summary of the scripture. Jump straight into the human experience.
Write ONLY the reflection — no title, no label, no scripture reference. Just the reflection itself, in ${langName}.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 400,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  if (block.type !== "text") throw new Error("Unexpected response type from Claude");
  return block.text.trim();
}

const interpretationCache = new Map<string, string>();

export async function getCachedInterpretation(
  cacheKey: string,
  params: GenerateInterpretationParams
): Promise<string> {
  if (interpretationCache.has(cacheKey)) {
    return interpretationCache.get(cacheKey)!;
  }
  const text = await generateInterpretation(params);
  interpretationCache.set(cacheKey, text);
  return text;
}
