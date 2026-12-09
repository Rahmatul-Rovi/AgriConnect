"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Minus, Plus, Trash2, ShoppingBag, Store, ArrowRight, Truck } from "lucide-react";
import { useCart, type CartItem } from "@/components/shared/CartProvider";
import { taka } from "@/lib/format";
import { DELIVERY_FEES } from "@/lib/delivery";

export default function CartView() {
  const { items, ready, total, count, setQty, remove, clear } = useCart();

  // Seller wise group
  const groups = useMemo(() => {
    const map = new Map<string, CartItem[]>();
    for (const item of items) {
      map.set(item.storeName, [...(map.get(item.storeName) ?? []), item]);
    }
    return [...map.entries()];
  }, [items]);

  if (!ready) {
    return <div className="mt-8 h-72 animate-pulse rounded-2xl bg-white" />;
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
          <ShoppingBag className="h-8 w-8" />
        </span>
        <p className="mt-4 text-lg font-semibold text-ink">Your cart is empty</p>
        <p className="mt-1 text-sm text-ink-muted">Add some fresh products to get started.</p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Browse products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
      {/* Items */}
      <div className="space-y-5">
        {groups.map(([store, list]) => (
          <section key={store} className="overflow-hidden rounded-2xl border border-line bg-white">
            <header className="flex items-center gap-2 border-b border-line bg-primary-50/60 px-5 py-3 text-sm font-semibold text-primary-900">
              <Store className="h-4 w-4" /> {store}
            </header>

            <ul className="divide-y divide-line">
              {list.map((item) => (
                <li key={item.productId} className="flex gap-4 p-5">
                  <Link
                    href={`/products/${item.productId}`}
                    className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-50 text-3xl"
                  >
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      "🌿"
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <Link href={`/products/${item.productId}`} className="font-semibold text-ink hover:text-primary-700">
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-sm text-ink-muted">
                        {taka(item.price)} / {item.unit}
                      </p>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="flex items-center rounded-lg border border-line">
                        <button
                          onClick={() => setQty(item.productId, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center text-ink-muted hover:text-primary-700"
                          aria-label="Decrease"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => setQty(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex h-9 w-9 items-center justify-center text-ink-muted hover:text-primary-700 disabled:opacity-40"
                          aria-label="Increase"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="w-24 text-right font-bold text-ink">{taka(item.price * item.quantity)}</p>

                      <button
                        onClick={() => remove(item.productId)}
                        className="text-ink-muted transition-colors hover:text-red-600"
                        aria-label="Remove"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <button onClick={clear} className="text-sm font-medium text-ink-muted hover:text-red-600">
          Clear cart
        </button>
      </div>

      {/* Summary */}
      <aside className="h-fit rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold text-ink">Order summary</h2>

        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-muted">Items ({count})</dt>
            <dd className="font-medium text-ink">{taka(total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Sellers</dt>
            <dd className="font-medium text-ink">{groups.length}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Delivery</dt>
            <dd className="font-medium text-ink-muted">At checkout</dd>
          </div>
        </dl>

        <div className="mt-5 rounded-xl bg-primary-50 p-3 text-xs leading-relaxed text-primary-900">
          <p className="flex items-center gap-1.5 font-semibold">
            <Truck className="h-4 w-4" /> Delivery charge (per seller)
          </p>
          <p className="mt-1">
            Inside Dhaka {taka(DELIVERY_FEES.dhaka)} · Outside Dhaka {taka(DELIVERY_FEES.outside)}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
          <span className="font-semibold text-ink">Subtotal</span>
          <span className="text-2xl font-bold text-primary-700">{taka(total)}</span>
        </div>

        <Link
          href="/checkout"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-6 py-3.5 font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
        >
          Proceed to checkout <ArrowRight className="h-5 w-5" />
        </Link>
        <Link href="/products" className="mt-3 block text-center text-sm font-medium text-primary-700 hover:underline">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}