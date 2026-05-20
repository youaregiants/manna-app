import { NextRequest } from "next/server";
import { auth } from "@/auth";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || !pool) {
    return Response.json({ streak: 0, longest: 0 });
  }

  const { rows } = await pool.query(
    "SELECT current_streak, longest_streak, last_visit FROM manna_streaks WHERE user_id = $1",
    [session.user.id]
  );

  if (!rows[0]) {
    return Response.json({ streak: 0, longest: 0 });
  }

  return Response.json({
    streak: rows[0].current_streak,
    longest: rows[0].longest_streak,
    lastVisit: rows[0].last_visit,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !pool) {
    return Response.json({ ok: true });
  }

  const { today } = await req.json() as { today: string };
  const userId = session.user.id;

  const existing = await pool.query(
    "SELECT current_streak, longest_streak, last_visit FROM manna_streaks WHERE user_id = $1",
    [userId]
  );

  if (!existing.rows[0]) {
    await pool.query(
      "INSERT INTO manna_streaks (user_id, current_streak, longest_streak, last_visit) VALUES ($1, 1, 1, $2)",
      [userId, today]
    );
    return Response.json({ streak: 1, longest: 1 });
  }

  const { current_streak, longest_streak, last_visit } = existing.rows[0];
  const lastDate = new Date(last_visit);
  const todayDate = new Date(today);
  const diffDays = Math.round((todayDate.getTime() - lastDate.getTime()) / 86400000);

  let newStreak = current_streak;
  if (diffDays === 1) {
    newStreak = current_streak + 1;
  } else if (diffDays > 1) {
    newStreak = 1;
  }
  // diffDays === 0: same day, no change

  const newLongest = Math.max(longest_streak, newStreak);

  await pool.query(
    `UPDATE manna_streaks
     SET current_streak = $2, longest_streak = $3, last_visit = $4, updated_at = NOW()
     WHERE user_id = $1`,
    [userId, newStreak, newLongest, today]
  );

  return Response.json({ streak: newStreak, longest: newLongest });
}
