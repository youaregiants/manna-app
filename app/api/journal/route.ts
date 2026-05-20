import { NextRequest } from "next/server";
import { auth } from "@/auth";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || !pool) {
    return Response.json({ entries: [] });
  }

  const { rows } = await pool.query(
    `SELECT date, reference, gospel_title, passage_text, interpretation, note, updated_at
     FROM manna_journal WHERE user_id = $1 ORDER BY date DESC LIMIT 365`,
    [session.user.id]
  );

  return Response.json({ entries: rows });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !pool) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const { date, reference, gospelTitle, passageText, interpretation, note } =
    await req.json() as {
      date: string;
      reference: string;
      gospelTitle: string;
      passageText: string;
      interpretation: string;
      note: string;
    };

  await pool.query(
    `INSERT INTO manna_journal (user_id, date, reference, gospel_title, passage_text, interpretation, note)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (user_id, date) DO UPDATE
     SET note = $7, updated_at = NOW()`,
    [session.user.id, date, reference, gospelTitle, passageText, interpretation, note || ""]
  );

  return Response.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !pool) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const { date, note } = await req.json() as { date: string; note: string };

  await pool.query(
    `UPDATE manna_journal SET note = $3, updated_at = NOW()
     WHERE user_id = $1 AND date = $2`,
    [session.user.id, date, note]
  );

  return Response.json({ ok: true });
}
