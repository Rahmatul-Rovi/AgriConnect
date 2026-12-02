import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  storeName: z.string().trim().min(2, "Store name is too short").max(80),
  businessType: z.enum(["farmer", "wholesaler", "warehouse", "supplier", "other"]),
  phone: z.string().trim().regex(/^01[3-9]\d{8}$/, "Enter a valid phone number (01XXXXXXXXX)"),
  address: z.string().trim().min(10, "Please enter your full address").max(200),
  description: z.string().trim().max(500).optional().nullable(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Please login first" }, { status: 401 });
  if (session.role === "admin") {
    return NextResponse.json({ error: "Admin accounts cannot become sellers" }, { status: 403 });
  }
  if (session.role === "seller") {
    return NextResponse.json({ error: "You already have a store" }, { status: 409 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  try {
    await withTransaction(async (db) => {
      await db.query(
        `INSERT INTO seller_applications (user_id, store_name, business_type, phone, address, description)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [session.userId, d.storeName, d.businessType, d.phone, d.address, d.description ?? null]
      );

      // Sob admin er kache notification
      await db.query(
        `INSERT INTO notifications (user_id, type, title, message, link)
         SELECT id, 'seller_application', 'New seller application', $1, '/admin/applications'
         FROM users WHERE role = 'admin'`,
        [`${session.name} applied to open "${d.storeName}"`]
      );
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "You already have a pending application" }, { status: 409 });
    }
    console.error("Application error:", err);
    return NextResponse.json({ error: "Could not submit your application" }, { status: 500 });
  }
}