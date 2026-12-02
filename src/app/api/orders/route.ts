
import { NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { calcCommission, round2, type CommissionRule } from "@/lib/commission";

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

  shippingName: z.string().trim().min(2, "Please enter your name"),

  shippingPhone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Enter a valid phone number (01XXXXXXXXX)"),

  shippingAddress: z
    .string()
    .trim()
    .min(10, "Please enter your full delivery address"),
});

export async function POST(req: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { error: "Please login to place an order" },
      { status: 401 }
    );
  }

  // Admin accounts cannot place orders
  if (session.role === "admin") {
    return NextResponse.json(
      { error: "Admin accounts can't place orders" },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const {
    items,
    shippingName,
    shippingPhone,
    shippingAddress,
  } = parsed.data;

  // Merge duplicate products
  const wanted = new Map<number, number>();

  for (const i of items) {
    wanted.set(
      i.productId,
      (wanted.get(i.productId) ?? 0) + i.quantity
    );
  }

  try {
    const orderId = await withTransaction(async (db) => {
      const ids = [...wanted.keys()];

      // Row lock: prevent stock issues during simultaneous orders
      const { rows: products } = await db.query(
        `SELECT p.id, p.name, p.price, p.stock, p.seller_id,
                s.user_id AS seller_user_id
         FROM products p
         JOIN sellers s ON s.id = p.seller_id
         WHERE p.id = ANY($1::int[])
           AND p.is_active
           AND s.status = 'approved'
         ORDER BY p.id
         FOR UPDATE OF p`,
        [ids]
      );

      if (products.length !== ids.length) {
        throw new OrderError(
          "Some products in your cart are no longer available. Please review your cart."
        );
      }

      const { rows: rules } = await db.query(
        `SELECT seller_id, type, value
         FROM commission_settings
         WHERE is_active`
      );

      const lines = products.map((p) => {
        // Prevent sellers from buying their own products
        if (p.seller_user_id === session.userId) {
          throw new OrderError(
            `You can't buy your own product "${p.name}". Please remove it from your cart.`
          );
        }

        const qty = wanted.get(p.id)!;

        if (p.stock <= 0) {
          throw new OrderError(
            `"${p.name}" is out of stock. Please remove it from your cart.`
          );
        }

        if (p.stock < qty) {
          throw new OrderError(
            `Only ${p.stock} left for "${p.name}". Please update your cart.`
          );
        }

        const unitPrice = Number(p.price);
        const subtotal = round2(unitPrice * qty);

        return {
          productId: p.id as number,
          sellerId: p.seller_id as number,
          name: p.name as string,
          qty,
          unitPrice,
          subtotal,
          commission: calcCommission(
            subtotal,
            p.seller_id,
            rules as CommissionRule[]
          ),
        };
      });

      const total = round2(
        lines.reduce((sum, l) => sum + l.subtotal, 0)
      );

      const {
        rows: [order],
      } = await db.query(
        `INSERT INTO orders
           (customer_id, total, shipping_name, shipping_phone, shipping_address)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [
          session.userId,
          total,
          shippingName,
          shippingPhone,
          shippingAddress,
        ]
      );

      for (const l of lines) {
        await db.query(
          `INSERT INTO order_items
             (order_id, product_id, seller_id, product_name, quantity,
              unit_price, subtotal, commission_amount)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            order.id,
            l.productId,
            l.sellerId,
            l.name,
            l.qty,
            l.unitPrice,
            l.subtotal,
            l.commission,
          ]
        );

        await db.query(
          `UPDATE products
           SET stock = stock - $1
           WHERE id = $2`,
          [l.qty, l.productId]
        );
      }

      return order.id as number;
    });

    return NextResponse.json({ orderId });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json(
        { error: err.message },
        { status: 409 }
      );
    }

    console.error("Order error:", err);

    return NextResponse.json(
      { error: "Could not place your order. Please try again." },
      { status: 500 }
    );
  }
}
