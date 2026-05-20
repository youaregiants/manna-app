import pool from "@/lib/db";
import bcrypt from "bcryptjs";

export interface DBUser {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string | null;
  isPremium: boolean;
  stripeCustomerId: string | null;
}

export async function getUserByEmail(email: string): Promise<DBUser | null> {
  if (!pool) return null;
  const { rows } = await pool.query(
    "SELECT id, email, name, password_hash, is_premium, stripe_customer_id FROM manna_users WHERE email = $1",
    [email.toLowerCase()]
  );
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    email: rows[0].email,
    name: rows[0].name,
    passwordHash: rows[0].password_hash,
    isPremium: rows[0].is_premium,
    stripeCustomerId: rows[0].stripe_customer_id,
  };
}

export async function getUserById(id: string): Promise<DBUser | null> {
  if (!pool) return null;
  const { rows } = await pool.query(
    "SELECT id, email, name, password_hash, is_premium, stripe_customer_id FROM manna_users WHERE id = $1",
    [id]
  );
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    email: rows[0].email,
    name: rows[0].name,
    passwordHash: rows[0].password_hash,
    isPremium: rows[0].is_premium,
    stripeCustomerId: rows[0].stripe_customer_id,
  };
}

export async function createUser(email: string, name: string, password: string): Promise<DBUser> {
  if (!pool) throw new Error("Database not configured");
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO manna_users (email, name, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, email, name, is_premium, stripe_customer_id`,
    [email.toLowerCase(), name, hash]
  );
  return {
    id: rows[0].id,
    email: rows[0].email,
    name: rows[0].name,
    passwordHash: hash,
    isPremium: false,
    stripeCustomerId: null,
  };
}

export async function verifyPassword(user: DBUser, password: string): Promise<boolean> {
  if (!user.passwordHash) return false;
  return bcrypt.compare(password, user.passwordHash);
}

export async function markUserPremium(userId: string, customerId: string, subscriptionId: string) {
  if (!pool) return;
  await pool.query(
    `UPDATE manna_users
     SET is_premium = TRUE, stripe_customer_id = $2, stripe_subscription_id = $3, updated_at = NOW()
     WHERE id = $1`,
    [userId, customerId, subscriptionId]
  );
}

export async function markUserFree(subscriptionId: string) {
  if (!pool) return;
  await pool.query(
    `UPDATE manna_users
     SET is_premium = FALSE, stripe_subscription_id = NULL, updated_at = NOW()
     WHERE stripe_subscription_id = $1`,
    [subscriptionId]
  );
}
