import { sql } from "./db";
import type { Tx } from "./db";

export interface NotifyInput {
  userId: number;
  type: string;
  title: string;
  message?: string | null;
  link?: string | null;
}

export async function notify(n: NotifyInput) {
  try {
    await sql`
      INSERT INTO notifications (user_id, type, title, message, link)
      VALUES (${n.userId}, ${n.type}, ${n.title}, ${n.message ?? null}, ${n.link ?? null})`;
  } catch (err) {
    console.error("Notification failed:", err);
  }
}

export async function notifyTx(db: Tx, n: NotifyInput) {
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, link) VALUES ($1, $2, $3, $4, $5)`,
    [n.userId, n.type, n.title, n.message ?? null, n.link ?? null]
  );
}

// Sob admin ke
export async function notifyAdminsTx(db: Tx, n: Omit<NotifyInput, "userId">) {
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, link)
     SELECT id, $1, $2, $3, $4 FROM users WHERE role = 'admin'`,
    [n.type, n.title, n.message ?? null, n.link ?? null]
  );
}