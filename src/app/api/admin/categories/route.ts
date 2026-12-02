import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { adminGuard, slugify } from "@/lib/admin";

const schema = z.object({
  name: z.string().trim().min(2, "Category name is too short").max(40, "Category name is too long"),
});

export async function POST(req: Request) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const name = parsed.data.name;
  const slug = slugify(name) || `cat-${Date.now()}`;

  const exists = await sql`
    SELECT id FROM categories WHERE slug = ${slug} OR lower(name) = lower(${name})`;
  if (exists.length > 0) {
    return NextResponse.json({ error: "This category already exists" }, { status: 409 });
  }

  const [row] = await sql`INSERT INTO categories (name, slug) VALUES (${name}, ${slug}) RETURNING id`;
  return NextResponse.json({ id: row.id });
}