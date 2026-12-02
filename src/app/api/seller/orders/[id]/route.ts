import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { sellerGuard } from "@/lib/seller";
import { round2 } from "@/lib/commission";

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const FLOW: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
};

const schema = z.object({ status: z.enum(["confirmed", "shipped", "delivered", "cancelled"]) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await sellerGuard();
  if (g.error) return g.error;
  const seller = g.seller;

  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const newStatus = parsed.data.status;

  try {
    await withTransaction(async (db) => {
      // seller_id check + row lock
      const {
        rows: [item],
      } = await db.query(
        `SELECT id, product_id, quantity, status, subtotal, commission_amount
         FROM order_items WHERE id = $1 AND seller_id = $2 FOR UPDATE`,
        [itemId, seller.id]
      );
      if (!item) throw new HttpError("Order not found", 404);

      if (!(FLOW[item.status] ?? []).includes(newStatus)) {
        throw new HttpError(`Cannot change status from ${item.status} to ${newStatus}`, 409);
      }

      await db.query(`UPDATE order_items SET status = $1 WHERE id = $2`, [newStatus, itemId]);

      if (newStatus === "cancelled" && item.product_id) {
        await db.query(`UPDATE products SET stock = stock + $1 WHERE id = $2 AND seller_id = $3`, [
          item.quantity,
          item.product_id,
          seller.id,
        ]);
      }

      if (newStatus === "delivered") {
        const gross = Number(item.subtotal);
        const commission = Number(item.commission_amount);
        await db.query(
          `INSERT INTO transactions (order_item_id, seller_id, gross_amount, commission_amount, net_amount)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (order_item_id) DO NOTHING`,
          [itemId, seller.id, gross, commission, round2(gross - commission)]
        );
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("Order status error:", err);
    return NextResponse.json({ error: "Could not update order" }, { status: 500 });
  }
}