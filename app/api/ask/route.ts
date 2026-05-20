import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const dynamic = "force-dynamic";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const {
      reference,
      gospelTitle,
      passageText,
      seasonLabel,
      question,
      history = [],
    } = await req.json() as {
      reference: string;
      gospelTitle: string;
      passageText: string;
      seasonLabel: string;
      question: string;
      history: Message[];
    };

    if (!question?.trim()) {
      return Response.json({ error: "Question is required." }, { status: 400 });
    }

    const systemPrompt = `You are a warm, scholarly, and approachable guide helping someone explore today's Bible passage.

Today's passage: ${reference} — "${gospelTitle}" (${seasonLabel})

Full text:
"""
${passageText.slice(0, 2000)}
"""

Answer the reader's questions about this passage with:
- Warmth and pastoral care
- Historical/cultural context when helpful
- Connection to everyday life
- Humility — acknowledge when something is uncertain or debated
- Brevity — 2-4 sentences unless the question genuinely needs more

You can reference other scripture but keep the focus on today's passage.`;

    const messages: Anthropic.MessageParam[] = [
      ...history.map(m => ({ role: m.role, content: m.content })),
      { role: "user", content: question },
    ];

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 500,
      system: systemPrompt,
      messages,
    });

    const answer = response.content[0].type === "text"
      ? response.content[0].text.trim()
      : "";

    return Response.json({ answer });
  } catch (err) {
    console.error("Ask error:", err);
    return Response.json({ error: "Failed to get a response. Please try again." }, { status: 500 });
  }
}
