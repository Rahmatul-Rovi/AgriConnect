import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [items, [count]] = await Promise.all([
    sql`SELECT id, type, title, message, link, is_read, created_at
        FROM notifications WHERE user_id = ${session.userId}
        ORDER BY created_at DESC LIMIT 15`,
    sql`SELECT COUNT(*)::int AS n FROM notifications WHERE user_id = ${session.userId} AND is_read = false`,
  ]);

  return NextResponse.json({ items, unread: count.n });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = z.object({ id: z.number().int().positive().optional() }).safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  if (parsed.data.id) {
    await sql`UPDATE notifications SET is_read = true WHERE id = ${parsed.data.id} AND user_id = ${session.userId}`;
  } else {
    await sql`UPDATE notifications SET is_read = true WHERE user_id = ${session.userId} AND is_read = false`;
  }
  return NextResponse.json({ ok: true });
}