import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const { id } = await params;
  const categoryId = Number(id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const rows = await sql`DELETE FROM categories WHERE id = ${categoryId} RETURNING id`;
  if (rows.length === 0) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}