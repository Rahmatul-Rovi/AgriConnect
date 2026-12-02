import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { adminGuard } from "@/lib/admin";

const schema = z
  .object({
    sellerId: z.number().int().positive().nullable(),
    type: z.enum(["percentage", "fixed"]),
    value: z.number().min(0, "Value cannot be negative").max(1_000_000),
  })
  .refine((d) => d.type !== "percentage" || d.value <= 100, {
    message: "Percentage cannot be more than 100",
    path: ["value"],
  });

export async function POST(req: Request) {
  const g = await adminGuard();
  if (g.error) return g.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { sellerId, type, value } = parsed.data;

  try {
    await withTransaction(async (db) => {
      await db.query(`DELETE FROM commission_settings WHERE seller_id IS NOT DISTINCT FROM $1::int`, [sellerId]);
      await db.query(
        `INSERT INTO commission_settings (seller_id, type, value, is_active) VALUES ($1::int, $2, $3, true)`,
        [sellerId, type, value]
      );
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Commission error:", err);
    return NextResponse.json({ error: "Could not save commission rule" }, { status: 500 });
  }
}