import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, ChevronLeft, Store, MapPin, Phone, Banknote, Truck } from "lucide-react";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { taka, formatDate, deriveOrderStatus } from "@/lib/format";
import { DELIVERY_LABELS, isDeliveryArea } from "@/lib/delivery";
import StatusBadge from "@/components/shared/StatusBadge";

export const dynamic = "force-dynamic";

interface Item {
  id: number;
  product_id: number | null;
  product_name: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
  status: string;
  store_name: string;
}

export default async function DashboardOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/orders");

  const { id } = await params;
  const sp = await searchParams;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) notFound();

  const [order] = await sql`
    SELECT * FROM orders WHERE id = ${orderId} AND customer_id = ${session.userId}`;
  if (!order) notFound();

  const items = (await sql`
    SELECT oi.id, oi.product_id, oi.product_name, oi.quantity, oi.unit_price, oi.subtotal, oi.status, s.store_name
    FROM order_items oi
    JOIN sellers s ON s.id = oi.seller_id
    WHERE oi.order_id = ${orderId}
    ORDER BY s.store_name, oi.id`) as Item[];

  const byStore = new Map<string, Item[]>();
  for (const i of items) byStore.set(i.store_name, [...(byStore.get(i.store_name) ?? []), i]);

  const overall = deriveOrderStatus(items.map((i) => i.status));
  const deliveryFee = Number(order.delivery_fee);
  const deliveryTotal = Number(order.delivery_total);
  const itemsTotal = Number(order.total) - deliveryTotal;
  const areaLabel = isDeliveryArea(order.delivery_area) && deliveryTotal > 0 ? DELIVERY_LABELS[order.delivery_area] : null;

  return (
    <div>
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-primary-700"
      >
        <ChevronLeft className="h-4 w-4" /> All orders
      </Link>

      {sp.placed === "1" && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-primary-200 bg-primary-50 p-5">
          <CheckCircle2 className="mt-0.5 h-6 w-6 text-primary-600" />
          <div>
            <p className="font-semibold text-primary-900">Thank you! Your order has been placed.</p>
            <p className="text-sm text-primary-800/80">Sellers will confirm your items shortly.</p>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-ink">Order #{order.id}</h1>
          <p className="mt-1 text-sm text-ink-muted">Placed on {formatDate(order.created_at)}</p>
        </div>
        <StatusBadge status={overall} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          {[...byStore.entries()].map(([store, list]) => (
            <section key={store} className="overflow-hidden rounded-2xl border border-line bg-white">
              <header className="flex items-center justify-between gap-3 border-b border-line bg-primary-50/60 px-5 py-3">
                <span className="flex items-center gap-2 text-sm font-semibold text-primary-900">
                  <Store className="h-4 w-4" /> {store}
                </span>
                <StatusBadge status={deriveOrderStatus(list.map((i) => i.status))} />
              </header>

              <ul className="divide-y divide-line">
                {list.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-4 p-5">
                    <div>
                      {i.product_id ? (
                        <Link href={`/products/${i.product_id}`} className="font-semibold text-ink hover:text-primary-700">
                          {i.product_name}
                        </Link>
                      ) : (
                        <p className="font-semibold text-ink">{i.product_name}</p>
                      )}
                      <p className="mt-0.5 text-sm text-ink-muted">
                        {taka(i.unit_price)} × {i.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-ink">{taka(i.subtotal)}</span>
                  </li>
                ))}
              </ul>

              <footer className="flex items-center justify-between border-t border-line bg-surface-muted px-5 py-3 text-sm">
                <span className="flex items-center gap-1.5 text-ink-muted">
                  <Truck className="h-4 w-4" /> Delivery from this seller
                </span>
                <span className="font-semibold text-ink">{deliveryFee > 0 ? taka(deliveryFee) : "Free"}</span>
              </footer>
            </section>
          ))}
        </div>

        <aside className="h-fit space-y-5 rounded-2xl border border-line bg-white p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Delivery to</p>
            <p className="mt-2 font-semibold text-ink">{order.shipping_name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
              <Phone className="h-3.5 w-3.5" /> {order.shipping_phone}
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {order.shipping_address}
            </p>
            {areaLabel && (
              <span className="mt-3 inline-block rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
                {areaLabel}
              </span>
            )}
          </div>

          <div className="border-t border-line pt-5">
            <p className="flex items-center gap-1.5 text-sm text-ink-muted">
              <Banknote className="h-4 w-4" /> {order.payment_method === "COD" ? "Cash on delivery" : order.payment_method}
            </p>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Items subtotal</dt>
                <dd className="font-medium text-ink">{taka(itemsTotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">
                  Delivery{deliveryTotal > 0 && byStore.size > 1 ? ` (${byStore.size} sellers)` : ""}
                </dt>
                <dd className="font-medium text-ink">{deliveryTotal > 0 ? taka(deliveryTotal) : "Free"}</dd>
              </div>
            </dl>

            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <span className="font-semibold text-ink">Total</span>
              <span className="text-2xl font-bold text-primary-700">{taka(order.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}