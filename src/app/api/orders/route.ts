import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { calcCommission, round2, type CommissionRule } from "@/lib/commission";
import { calcDelivery } from "@/lib/delivery";
import { taka } from "@/lib/format";
import { notifyTx, notifyAdminsTx } from "@/lib/notify";

class OrderError extends Error {}

const schema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(1000),
      })
    )
    .min(1, "Your cart is empty"),
  deliveryArea: z.enum(["dhaka", "outside"]),
  shippingName: z.string().trim().min(2, "Please enter your name"),
  shippingPhone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Enter a valid phone number (01XXXXXXXXX)"),
  shippingAddress: z.string().trim().min(10, "Please enter your full delivery address"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please login to place an order" }, { status: 401 });
  }
  if (session.role === "admin") {
    return NextResponse.json({ error: "Admin accounts can't place orders" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please select your delivery area and fill all fields" }, { status: 400 });
  }
  const { items, deliveryArea, shippingName, shippingPhone, shippingAddress } = parsed.data;

  const wanted = new Map<number, number>();
  for (const i of items) wanted.set(i.productId, (wanted.get(i.productId) ?? 0) + i.quantity);

  try {
    const orderId = await withTransaction(async (db) => {
      const ids = [...wanted.keys()];

      const { rows: products } = await db.query(
        `SELECT p.id, p.name, p.price, p.stock, p.seller_id, s.user_id AS seller_user_id
         FROM products p
         JOIN sellers s ON s.id = p.seller_id
         WHERE p.id = ANY($1::int[]) AND p.is_active AND s.status = 'approved'
         ORDER BY p.id
         FOR UPDATE OF p`,
        [ids]
      );

      if (products.length !== ids.length) {
        throw new OrderError("Some products in your cart are no longer available. Please review your cart.");
      }

      const { rows: rules } = await db.query(
        `SELECT seller_id, type, value FROM commission_settings WHERE is_active`
      );

      const lines = products.map((p) => {
        if (p.seller_user_id === session.userId) {
          throw new OrderError(`You can't buy your own product "${p.name}". Please remove it from your cart.`);
        }
        const qty = wanted.get(p.id)!;
        if (p.stock <= 0) throw new OrderError(`"${p.name}" is out of stock. Please remove it from your cart.`);
        if (p.stock < qty) throw new OrderError(`Only ${p.stock} left for "${p.name}". Please update your cart.`);

        const unitPrice = Number(p.price);
        const subtotal = round2(unitPrice * qty);
        return {
          productId: p.id as number,
          sellerId: p.seller_id as number,
          sellerUserId: p.seller_user_id as number,
          name: p.name as string,
          qty,
          unitPrice,
          subtotal,
          commission: calcCommission(subtotal, p.seller_id, rules as CommissionRule[]),
        };
      });

      const itemsTotal = round2(lines.reduce((sum, l) => sum + l.subtotal, 0));
      const sellerCount = new Set(lines.map((l) => l.sellerId)).size;
      const delivery = calcDelivery(deliveryArea, sellerCount);
      const total = round2(itemsTotal + delivery.total);

      const {
        rows: [order],
      } = await db.query(
        `INSERT INTO orders
           (customer_id, total, delivery_area, delivery_fee, delivery_total,
            shipping_name, shipping_phone, shipping_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [session.userId, total, deliveryArea, delivery.fee, delivery.total, shippingName, shippingPhone, shippingAddress]
      );

      for (const l of lines) {
        await db.query(
          `INSERT INTO order_items
             (order_id, product_id, seller_id, product_name, quantity, unit_price, subtotal, commission_amount)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [order.id, l.productId, l.sellerId, l.name, l.qty, l.unitPrice, l.subtotal, l.commission]
        );

        const {
          rows: [updated],
        } = await db.query(`UPDATE products SET stock = stock - $1 WHERE id = $2 RETURNING stock`, [l.qty, l.productId]);

        const left = Number(updated.stock);
        if (left === 0) {
          await notifyTx(db, {
            userId: l.sellerUserId,
            type: "out_of_stock",
            title: "Product sold out",
            message: `"${l.name}" is out of stock. Add more stock to keep selling.`,
            link: `/seller/products/${l.productId}/edit`,
          });
        } else if (left <= 10 && left + l.qty > 10) {
          await notifyTx(db, {
            userId: l.sellerUserId,
            type: "low_stock",
            title: "Low stock alert",
            message: `Only ${left} left for "${l.name}".`,
            link: `/seller/products/${l.productId}/edit`,
          });
        }
      }

      await notifyTx(db, {
        userId: session.userId,
        type: "order_placed",
        title: `Order #${order.id} placed`,
        message: `${lines.length} product${lines.length === 1 ? "" : "s"} · Total ${taka(total)}. Sellers will confirm shortly.`,
        link: `/orders/${order.id}`,
      });

      const bySeller = new Map<number, { count: number; sum: number }>();
      for (const l of lines) {
        const e = bySeller.get(l.sellerUserId) ?? { count: 0, sum: 0 };
        e.count += 1;
        e.sum += l.subtotal;
        bySeller.set(l.sellerUserId, e);
      }
      for (const [userId, e] of bySeller) {
        await notifyTx(db, {
          userId,
          type: "new_order",
          title: `New order #${order.id}`,
          message: `${shippingName} ordered ${e.count} product${e.count === 1 ? "" : "s"} worth ${taka(round2(e.sum))}.`,
          link: "/seller/orders",
        });
      }

      // Admin ke
      await notifyAdminsTx(db, {
        type: "new_order",
        title: `New order #${order.id}`,
        message: `${shippingName} placed an order of ${taka(total)}.`,
        link: "/admin/orders",
      });

      return order.id as number;
    });

    return NextResponse.json({ orderId });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("Order error:", err);
    return NextResponse.json({ error: "Could not place your order. Please try again." }, { status: 500 });
  }
}