import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";

const schema = z.object({ sellerId: z.number().int().positive() });

export async function POST(req: Request) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const rows = await sql`
    UPDATE transactions SET payout_status = 'paid'
    WHERE seller_id = ${parsed.data.sellerId} AND payout_status = 'pending'
    RETURNING id`;

  return NextResponse.json({ settled: rows.length });
}