import { neon, neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in .env.local");
}

neonConfig.webSocketConstructor = ws;

// Normal queries (fast, HTTP)
export const sql = neon(process.env.DATABASE_URL);

// Transactions (order place korar moto jaygay)
export type Tx = Awaited<ReturnType<Pool["connect"]>>;

export async function withTransaction<T>(fn: (db: Tx) => Promise<T>): Promise<T> {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}