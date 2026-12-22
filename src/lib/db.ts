import { Pool } from "pg";
import { neon } from "@neondatabase/serverless";

// Global connection pool for non-Neon / local Postgres runtimes
declare global {
  // eslint-disable-next-line no-var
  var __dbPool: Pool | undefined;
}

const connectionString =
  process.env.DATABASE_URL ||
  "postgresql://user:password@localhost:5432/archforge?sslmode=disable";

const useNeonHttp =
  connectionString.includes("neon.tech") && !connectionString.includes("localhost");

const neonSql = useNeonHttp ? neon(connectionString) : null;

export const pool =
  global.__dbPool ||
  new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false,
    },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

if (process.env.NODE_ENV !== "production") {
  global.__dbPool = pool;
}

/**
 * Executes a parameterized SQL query.
 * Uses Neon serverless HTTP driver in production (eliminates TCP/TLS/SCRAM cold-start handshake)
 * and falls back to pg Pool for local/non-Neon Postgres databases.
 */
export async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  if (neonSql) {
    const rows = await neonSql.query(text, params);
    return rows as T[];
  }
  const res = await pool.query(text, params);
  return res.rows as T[];
}

export async function queryOne<T = any>(text: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows.length > 0 ? rows[0] : null;
}
