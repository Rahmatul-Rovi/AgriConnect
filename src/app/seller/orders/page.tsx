import Link from "next/link";
import clsx from "clsx";
import { ClipboardList, User, Phone, MapPin, Truck, Package } from "lucide-react";
import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import { taka, formatDate, deriveOrderStatus } from "@/lib/format";
import { DELIVERY_LABELS, isDeliveryArea } from "@/lib/delivery";
import PageHeader from "@/components/seller/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import OrderActions from "@/components/seller/OrderActions";

export const dynamic = "force-dynamic";

const TABS = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled"];

interface Row {
  id: number;
  order_id: number;
  product_name: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
  commission_amount: string;
  status: string;
  created_at: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  delivery_area: string;
  delivery_fee: string;
}

interface Shipment {
  orderId: number;
  createdAt: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  deliveryFee: number;
  items: Row[];
  status: string;
}

export default async function SellerOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  const sp = await searchParams;
  const status = sp.status && TABS.includes(sp.status) && sp.status !== "all" ? sp.status : null;

  const rows = (await sql`
    SELECT oi.id, oi.order_id, oi.product_name, oi.quantity, oi.unit_price, oi.subtotal,
           oi.commission_amount, oi.status, oi.created_at,
           o.shipping_name, o.shipping_phone, o.shipping_address, o.delivery_area, o.delivery_fee
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE oi.seller_id = ${seller.id}
    ORDER BY oi.created_at DESC, oi.id
    LIMIT 500`) as Row[];

  // Ek order er sob item ek card e
  const map = new Map<number, Shipment>();
  for (const r of rows) {
    let s = map.get(r.order_id);
    if (!s) {
      s = {
        orderId: r.order_id,
        createdAt: r.created_at,
        name: r.shipping_name,
        phone: r.shipping_phone,
        address: r.shipping_address,
        area: r.delivery_area,
        deliveryFee: Number(r.delivery_fee),
        items: [],
        status: "pending",
      };
      map.set(r.order_id, s);
    }
    s.items.push(r);
  }
  const shipments = [...map.values()].map((s) => ({ ...s, status: deriveOrderStatus(s.items.map((i) => i.status)) }));

  const countMap: Record<string, number> = {};
  for (const s of shipments) countMap[s.status] = (countMap[s.status] ?? 0) + 1;
  const visible = status ? shipments.filter((s) => s.status === status) : shipments;

  return (
    <>
      <PageHeader title="Orders" subtitle="Each card is one customer order. Products from the same order stay together." />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = (status ?? "all") === t;
          const n = t === "all" ? shipments.length : countMap[t] ?? 0;
          return (
            <Link
              key={t}
              href={t === "all" ? "/seller/orders" : `/seller/orders?status=${t}`}
              className={clsx(
                "rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                active
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "border-line bg-white text-ink-muted hover:border-primary-300 hover:text-primary-800"
              )}
            >
              {t} <span className={active ? "text-primary-100" : "text-ink-muted/70"}>({n})</span>
            </Link>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <ClipboardList className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No orders here</p>
          <p className="mt-1 text-sm text-ink-muted">New orders will appear here as customers buy your products.</p>
        </div>
      ) : (
        <ul className="space-y-5">
          {visible.map((s) => {
            const counted = s.status === "cancelled" ? s.items : s.items.filter((i) => i.status !== "cancelled");
            const itemsTotal = counted.reduce((a, i) => a + Number(i.subtotal), 0);
            const commission = counted.reduce((a, i) => a + Number(i.commission_amount), 0);
            const earn = itemsTotal - commission;
            const customerPays = itemsTotal + s.deliveryFee;
            const areaLabel = isDeliveryArea(s.area) && s.deliveryFee > 0 ? DELIVERY_LABELS[s.area] : null;

            return (
              <li key={s.orderId} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-ink-muted">
                    Order <span className="font-semibold text-ink">#{s.orderId}</span> · {formatDate(s.createdAt)} ·{" "}
                    {counted.length} product{counted.length === 1 ? "" : "s"}
                  </p>
                  <StatusBadge status={s.status} />
                </div>

                <div className="mt-4 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
                  {/* Left: products + money */}
                  <div>
                    <ul className="divide-y divide-line rounded-xl border border-line">
                      {counted.map((i) => (
                        <li key={i.id} className="flex items-center justify-between gap-3 px-4 py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                              <Package className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">{i.product_name}</p>
                              <p className="text-xs text-ink-muted">
                                {taka(i.unit_price)} × {i.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-ink">{taka(i.subtotal)}</span>
                        </li>
                      ))}
                    </ul>

                    <dl className="mt-4 space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-ink-muted">Products total</dt>
                        <dd className="font-medium text-ink">{taka(itemsTotal)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="flex items-center gap-1.5 text-ink-muted">
                          <Truck className="h-3.5 w-3.5" /> Delivery charge{areaLabel ? ` (${areaLabel})` : ""}
                        </dt>
                        <dd className="font-medium text-ink">{s.deliveryFee > 0 ? taka(s.deliveryFee) : "Free"}</dd>
                      </div>
                      <div className="flex justify-between border-t border-line pt-1.5">
                        <dt className="font-semibold text-ink">Customer pays (cash)</dt>
                        <dd className="font-bold text-ink">{taka(customerPays)}</dd>
                      </div>
                      <div className="flex justify-between pt-1.5">
                        <dt className="text-ink-muted">Platform commission</dt>
                        <dd className="font-medium text-red-600">− {taka(commission)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="font-semibold text-ink">You earn (from products)</dt>
                        <dd className="font-bold text-primary-700">{taka(earn)}</dd>
                      </div>
                    </dl>
                  </div>

                  {/* Right: customer */}
                  <div className="h-fit rounded-xl bg-surface-muted p-4 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Deliver to</p>
                    <p className="mt-2 flex items-center gap-2 font-medium text-ink">
                      <User className="h-4 w-4 text-ink-muted" /> {s.name}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-ink-muted">
                      <Phone className="h-4 w-4" /> {s.phone}
                    </p>
                    <p className="mt-1.5 flex items-start gap-2 text-ink-muted">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {s.address}
                    </p>
                  </div>
                </div>

                {["pending", "confirmed", "shipped"].includes(s.status) && (
                  <div className="mt-5 border-t border-line pt-4">
                    <OrderActions orderId={s.orderId} status={s.status} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}