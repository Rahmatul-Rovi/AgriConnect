import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { sellerGuard } from "@/lib/seller";
import { expenseSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const g = await sellerGuard();
  if (g.error) return g.error;

  const parsed = expenseSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  const [row] = await sql`
    INSERT INTO expenses (seller_id, type, title, amount, expense_date, note)
    VALUES (${g.seller.id}, ${d.type}, ${d.title}, ${d.amount}, ${d.expenseDate}, ${d.note ?? null})
    RETURNING id`;

  return NextResponse.json({ id: row.id });
}