import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { sellerGuard } from "@/lib/seller";
import { productSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const g = await sellerGuard();
  if (g.error) return g.error;

  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  const [p] = await sql`
    INSERT INTO products (seller_id, category_id, name, description, price, unit, stock, image_url, is_active)
    VALUES (${g.seller.id}, ${d.categoryId}, ${d.name}, ${d.description ?? null}, ${d.price},
            ${d.unit}, ${d.stock}, ${d.imageUrl ?? null}, ${d.isActive})
    RETURNING id`;

  return NextResponse.json({ id: p.id });
}