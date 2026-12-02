import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { sellerGuard } from "@/lib/seller";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await sellerGuard();
  if (g.error) return g.error;

  const { id } = await params;
  const expenseId = Number(id);
  if (!Number.isInteger(expenseId) || expenseId <= 0) {
    return NextResponse.json({ error: "Expense not found" }, { status: 404 });
  }

  const rows = await sql`
    DELETE FROM expenses WHERE id = ${expenseId} AND seller_id = ${g.seller.id} RETURNING id`;
  if (rows.length === 0) return NextResponse.json({ error: "Expense not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}