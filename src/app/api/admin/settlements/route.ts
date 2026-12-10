import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";
import { taka } from "@/lib/format";
import { notify } from "@/lib/notify";

const schema = z.object({ sellerId: z.number().int().positive() });

export async function POST(req: Request) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const sellerId = parsed.data.sellerId;

  const rows = await sql`
    UPDATE transactions SET payout_status = 'paid'
    WHERE seller_id = ${sellerId} AND payout_status = 'pending'
    RETURNING commission_amount`;

  if (rows.length > 0) {
    const total = rows.reduce((s, r) => s + Number(r.commission_amount), 0);
    const [seller] = await sql`SELECT user_id FROM sellers WHERE id = ${sellerId}`;
    if (seller) {
      await notify({
        userId: seller.user_id,
        type: "settlement",
        title: "Commission settled",
        message: `AgriConnect received your commission of ${taka(total)}. Your balance is clear.`,
        link: "/seller/finance",
      });
    }
  }

  return NextResponse.json({ settled: rows.length });
}