import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const { id } = await params;
  const ruleId = Number(id);
  if (!Number.isInteger(ruleId) || ruleId <= 0) {
    return NextResponse.json({ error: "Rule not found" }, { status: 404 });
  }

  const rows = await sql`
    DELETE FROM commission_settings WHERE id = ${ruleId} AND seller_id IS NOT NULL RETURNING id`;
  if (rows.length === 0) return NextResponse.json({ error: "Rule not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}