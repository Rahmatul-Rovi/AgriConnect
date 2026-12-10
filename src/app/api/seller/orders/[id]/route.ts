import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { sellerGuard } from "@/lib/seller";
import { round2 } from "@/lib/commission";
import { deriveOrderStatus } from "@/lib/format";
import { notifyTx } from "@/lib/notify";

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
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const newStatus = parsed.data.status;

  try {
    await withTransaction(async (db) => {
      const { rows: items } = await db.query(
        `SELECT id, product_id, quantity, status, subtotal, commission_amount
         FROM order_items WHERE order_id = $1 AND seller_id = $2
         ORDER BY id FOR UPDATE`,
        [orderId, seller.id]
      );
      if (items.length === 0) throw new HttpError("Order not found", 404);

      const active = items.filter((i) => i.status !== "cancelled");
      if (active.length === 0) throw new HttpError("This order is already cancelled", 409);

      const current = deriveOrderStatus(active.map((i) => i.status));
      if (!(FLOW[current] ?? []).includes(newStatus)) {
        throw new HttpError(`Cannot change status from ${current} to ${newStatus}`, 409);
      }

      for (const item of active) {
        await db.query(`UPDATE order_items SET status = $1 WHERE id = $2`, [newStatus, item.id]);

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
            [item.id, seller.id, gross, commission, round2(gross - commission)]
          );
        }
      }

      // Customer ke janano
      const {
        rows: [order],
      } = await db.query(`SELECT customer_id FROM orders WHERE id = $1`, [orderId]);

      const texts: Record<string, { title: string; message: string }> = {
        confirmed: {
          title: `Order #${orderId} confirmed`,
          message: `${seller.store_name} confirmed your items and is preparing them.`,
        },
        shipped: {
          title: `Order #${orderId} is on the way`,
          message: `${seller.store_name} has shipped your items.`,
        },
        delivered: {
          title: `Order #${orderId} delivered`,
          message: `Your items from ${seller.store_name} were delivered. Thank you for shopping!`,
        },
        cancelled: {
          title: `Order #${orderId} item cancelled`,
          message: `${seller.store_name} cancelled your items from this order.`,
        },
      };

      if (order) {
        await notifyTx(db, {
          userId: order.customer_id,
          type: `order_${newStatus}`,
          title: texts[newStatus].title,
          message: texts[newStatus].message,
          link: `/orders/${orderId}`,
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("Order status error:", err);
    return NextResponse.json({ error: "Could not update order" }, { status: 500 });
  }
}