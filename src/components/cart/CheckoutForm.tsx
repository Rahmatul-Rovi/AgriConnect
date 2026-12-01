"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Banknote, Store, ArrowRight } from "lucide-react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useCart, type CartItem } from "@/components/shared/CartProvider";
import { taka } from "@/lib/format";

export default function CheckoutForm({
  defaultName,
  defaultPhone,
}: {
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const { items, ready, total, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(false);

  const groups = useMemo(() => {
    const map = new Map<string, CartItem[]>();
    for (const item of items) map.set(item.storeName, [...(map.get(item.storeName) ?? []), item]);
    return [...map.entries()];
  }, [items]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const f = new FormData(e.currentTarget);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingName: f.get("name"),
        shippingPhone: f.get("phone"),
        shippingAddress: f.get("address"),
      }),
    });
    const data = await res.json();

    if (res.status === 401) {
      router.push("/login?next=/checkout");
      return;
    }
    if (!res.ok) {
      setLoading(false);
      return toast.error(data.error ?? "Could not place order");
    }

    setPlaced(true);
    clear();
    toast.success("Order placed successfully!");
    router.push(`/orders/${data.orderId}?placed=1`);
  }

  if (!ready) return <div className="mt-8 h-72 animate-pulse rounded-2xl bg-white" />;

  if (placed) {
    return <p className="mt-10 text-center text-ink-muted">Order placed. Redirecting...</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-16 text-center">
        <p className="text-lg font-semibold text-ink">Your cart is empty</p>
        <Link
          href="/products"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Browse products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {/* Delivery */}
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-lg font-bold text-ink">Delivery information</h2>
          <div className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" name="name" defaultValue={defaultName} placeholder="Your name" required />
              <Input label="Phone" name="phone" defaultValue={defaultPhone} placeholder="01XXXXXXXXX" required />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="address" className="block text-sm font-medium text-ink">
                Full address
              </label>
              <textarea
                id="address"
                name="address"
                rows={3}
                required
                placeholder="House, road, area, district"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100"
              />
            </div>
          </div>
        </section>

        {/* Payment */}
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-lg font-bold text-ink">Payment method</h2>
          <div className="mt-4 flex items-center gap-4 rounded-xl border-2 border-primary-600 bg-primary-50 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-600 text-white">
              <Banknote className="h-6 w-6" />
            </span>
            <div>
              <p className="font-semibold text-ink">Cash on delivery</p>
              <p className="text-sm text-ink-muted">Pay in cash when you receive your products.</p>
            </div>
          </div>
        </section>
      </div>

      {/* Summary */}
      <aside className="h-fit rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold text-ink">Your order</h2>

        <div className="mt-5 space-y-5">
          {groups.map(([store, list]) => (
            <div key={store}>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Store className="h-3.5 w-3.5" /> {store}
              </p>
              <ul className="mt-2 space-y-2">
                {list.map((i) => (
                  <li key={i.productId} className="flex justify-between gap-3 text-sm">
                    <span className="text-ink">
                      {i.name} <span className="text-ink-muted">× {i.quantity}</span>
                    </span>
                    <span className="font-medium text-ink">{taka(i.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {groups.length > 1 && (
          <p className="mt-5 rounded-lg bg-accent-400/15 p-3 text-xs text-ink-muted">
            Your order has items from {groups.length} sellers. Each seller will prepare and ship their part separately.
          </p>
        )}

        <div className="mt-5 flex justify-between border-t border-line pt-5 text-sm">
          <span className="text-ink-muted">Delivery</span>
          <span className="font-medium text-primary-700">Free</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-semibold text-ink">Total</span>
          <span className="text-2xl font-bold text-primary-700">{taka(total)}</span>
        </div>

        <Button type="submit" size="lg" loading={loading} className="mt-6 w-full">
          Place order
        </Button>
      </aside>
    </form>
  );
}