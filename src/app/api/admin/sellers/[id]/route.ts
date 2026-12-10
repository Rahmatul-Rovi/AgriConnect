import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { adminGuard } from "@/lib/admin";
import { notify } from "@/lib/notify";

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
  const status = parsed.data.status;

  const rows = await sql`
    UPDATE sellers SET status = ${status} WHERE id = ${sellerId} RETURNING user_id, store_name`;
  if (rows.length === 0) return NextResponse.json({ error: "Seller not found" }, { status: 404 });

  await notify(
    status === "suspended"
      ? {
          userId: rows[0].user_id,
          type: "seller_suspended",
          title: "Your store was suspended",
          message: `"${rows[0].store_name}" is hidden from the marketplace. Please contact the admin.`,
          link: "/seller",
        }
      : {
          userId: rows[0].user_id,
          type: "seller_approved",
          title: "Your store is active",
          message: `"${rows[0].store_name}" is live in the marketplace again.`,
          link: "/seller",
        }
  );

  return NextResponse.json({ ok: true });
}