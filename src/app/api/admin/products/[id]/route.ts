import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";
import { notify } from "@/lib/notify";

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
  const isActive = parsed.data.isActive;

  const rows = await sql`
    UPDATE products p SET is_active = ${isActive}
    FROM sellers s
    WHERE p.id = ${productId} AND s.id = p.seller_id
    RETURNING p.name, s.user_id`;
  if (rows.length === 0) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  await notify({
    userId: rows[0].user_id,
    type: isActive ? "product_shown" : "product_hidden",
    title: isActive ? "Product is visible again" : "A product was hidden by admin",
    message: isActive
      ? `"${rows[0].name}" is live in the marketplace again.`
      : `"${rows[0].name}" is hidden from customers. Please contact the admin.`,
    link: `/seller/products/${productId}/edit`,
  });

  return NextResponse.json({ ok: true });
}