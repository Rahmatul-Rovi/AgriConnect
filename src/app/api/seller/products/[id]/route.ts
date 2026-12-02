import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { sellerGuard } from "@/lib/seller";
import { productSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const g = await sellerGuard();
  if (g.error) return g.error;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  // seller_id check
  const rows = await sql`
    UPDATE products
    SET category_id = ${d.categoryId}, name = ${d.name}, description = ${d.description ?? null},
        price = ${d.price}, unit = ${d.unit}, stock = ${d.stock},
        image_url = ${d.imageUrl ?? null}, is_active = ${d.isActive}
    WHERE id = ${productId} AND seller_id = ${g.seller.id}
    RETURNING id`;

  if (rows.length === 0) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const g = await sellerGuard();
  if (g.error) return g.error;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const rows = await sql`
    DELETE FROM products WHERE id = ${productId} AND seller_id = ${g.seller.id} RETURNING id`;

  if (rows.length === 0) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}