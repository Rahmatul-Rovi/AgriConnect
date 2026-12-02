import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";

const schema = z.object({ status: z.enum(["approved", "suspended"]) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const { id } = await params;
  const sellerId = Number(id);
  if (!Number.isInteger(sellerId) || sellerId <= 0) {
    return NextResponse.json({ error: "Seller not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const rows = await sql`
    UPDATE sellers SET status = ${parsed.data.status} WHERE id = ${sellerId} RETURNING id`;
  if (rows.length === 0) return NextResponse.json({ error: "Seller not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}