import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";

const schema = z.object({ isActive: z.boolean() });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const rows = await sql`
    UPDATE products SET is_active = ${parsed.data.isActive} WHERE id = ${productId} RETURNING id`;
  if (rows.length === 0) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}