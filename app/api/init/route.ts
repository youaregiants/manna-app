import { initSchema } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await initSchema();
    return Response.json({ ok: true, message: "Schema initialized." });
  } catch (err) {
    console.error("Schema init error:", err);
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
