import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { adminGuard } from "@/lib/admin";

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const schema = z.object({
  action: z.enum(["approve", "reject"]),
  reason: z.string().trim().max(300).optional().nullable(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g.error) return g.error;
  const adminId = g.session.userId;

  const { id } = await params;
  const appId = Number(id);
  if (!Number.isInteger(appId) || appId <= 0) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { action, reason } = parsed.data;

  try {
    await withTransaction(async (db) => {
      const {
        rows: [app],
      } = await db.query(
        `SELECT id, user_id, store_name, phone, address, description, status
         FROM seller_applications WHERE id = $1 FOR UPDATE`,
        [appId]
      );
      if (!app) throw new HttpError("Application not found", 404);
      if (app.status !== "pending") throw new HttpError("This application was already reviewed", 409);

      if (action === "approve") {
        const {
          rows: [user],
        } = await db.query(`SELECT role FROM users WHERE id = $1 FOR UPDATE`, [app.user_id]);
        if (!user) throw new HttpError("User not found", 404);
        if (user.role === "admin") throw new HttpError("Admin accounts cannot become sellers", 409);

        await db.query(
          `INSERT INTO sellers (user_id, store_name, description, address, status)
           VALUES ($1, $2, $3, $4, 'approved')
           ON CONFLICT (user_id) DO NOTHING`,
          [app.user_id, app.store_name, app.description, app.address]
        );
        
        await db.query(
          `UPDATE users SET role = 'seller', phone = COALESCE(NULLIF(phone, ''), $2) WHERE id = $1`,
          [app.user_id, app.phone]
        );
       
        await db.query(
          `UPDATE seller_applications SET status = 'approved', reviewed_by = $2, reviewed_at = now() WHERE id = $1`,
          [appId, adminId]
        );
        
        await db.query(
          `INSERT INTO notifications (user_id, type, title, message, link)
           VALUES ($1, 'application_approved', 'Your store is approved!', $2, '/seller')`,
          [app.user_id, `Congratulations! "${app.store_name}" is now live. Add your first product.`]
        );
      } else {
        await db.query(
          `UPDATE seller_applications
           SET status = 'rejected', reject_reason = $2, reviewed_by = $3, reviewed_at = now() WHERE id = $1`,
          [appId, reason || null, adminId]
        );
        await db.query(
          `INSERT INTO notifications (user_id, type, title, message, link)
           VALUES ($1, 'application_rejected', 'Seller application not approved', $2, '/become-seller')`,
          [app.user_id, reason ? `Reason: ${reason}` : "Please check your details and apply again."]
        );
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("Application review error:", err);
    return NextResponse.json({ error: "Could not update application" }, { status: 500 });
  }
}