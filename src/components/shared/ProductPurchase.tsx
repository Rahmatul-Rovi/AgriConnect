"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import Button from "@/components/ui/Button";
import { useCart, type CartItem } from "./CartProvider";

export default function ProductPurchase({ product }: { product: Omit<CartItem, "quantity"> }) {
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const router = useRouter();
  const out = product.stock <= 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-ink">Quantity</span>
        <div className="flex items-center rounded-xl border border-line bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={out}
            className="flex h-11 w-11 items-center justify-center text-ink-muted hover:text-primary-700 disabled:opacity-40"
            aria-label="Decrease"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center font-semibold">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            disabled={out || qty >= product.stock}
            className="flex h-11 w-11 items-center justify-center text-ink-muted hover:text-primary-700 disabled:opacity-40"
            aria-label="Increase"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <span className="text-sm text-ink-muted">{product.unit}</span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="lg" variant="secondary" disabled={out} onClick={() => add(product, qty)} className="flex-1">
          <ShoppingCart className="h-5 w-5" /> Add to cart
        </Button>
        <Button
          size="lg"
          disabled={out}
          onClick={() => {
            add(product, qty);
            router.push("/cart");
          }}
          className="flex-1"
        >
          <Zap className="h-5 w-5" /> Buy now
        </Button>
      </div>
    </div>
  );
}