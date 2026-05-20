import { Pool, type PoolClient } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var _pgPool: Pool | undefined;
}

function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return new Pool({ connectionString: url, max: 5 });
}

// Singleton pool to avoid exhausting connections in dev
const pool = globalThis._pgPool ?? createPool();
if (process.env.NODE_ENV !== "production") {
  globalThis._pgPool = pool ?? undefined;
}

export default pool;

export async function withClient<T>(fn: (client: PoolClient) => Promise<T>): Promise<T | null> {
  if (!pool) return null;
  const client = await pool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}

/** Run once on startup: create tables if they don't exist */
export async function initSchema() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS manna_users (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email       VARCHAR(255) UNIQUE NOT NULL,
      name        VARCHAR(255),
      password_hash VARCHAR(255),
      is_premium  BOOLEAN DEFAULT FALSE,
      stripe_customer_id    VARCHAR(255),
      stripe_subscription_id VARCHAR(255),
      created_at  TIMESTAMPTZ DEFAULT NOW(),
      updated_at  TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS manna_journal (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id     UUID REFERENCES manna_users(id) ON DELETE CASCADE,
      date        DATE NOT NULL,
      reference   VARCHAR(100),
      gospel_title VARCHAR(255),
      passage_text TEXT,
      interpretation TEXT,
      note        TEXT DEFAULT '',
      created_at  TIMESTAMPTZ DEFAULT NOW(),
      updated_at  TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, date)
    );

    CREATE TABLE IF NOT EXISTS manna_streaks (
      user_id         UUID PRIMARY KEY REFERENCES manna_users(id) ON DELETE CASCADE,
      current_streak  INTEGER DEFAULT 1,
      longest_streak  INTEGER DEFAULT 1,
      last_visit      DATE DEFAULT CURRENT_DATE,
      updated_at      TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS manna_prefs (
      user_id       UUID PRIMARY KEY REFERENCES manna_users(id) ON DELETE CASCADE,
      language      VARCHAR(10) DEFAULT 'en',
      denomination  VARCHAR(30) DEFAULT 'catholic',
      translation   VARCHAR(20) DEFAULT 'web',
      updated_at    TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}
