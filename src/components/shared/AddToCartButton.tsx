"use client";

import { ShoppingCart } from "lucide-react";
import { useCart, type CartItem } from "./CartProvider";
import Button from "../ui/Button";

export default function AddToCartButton({
  product,
  className,
}: {
  product: Omit<CartItem, "quantity">;
  className?: string;
}) {
  const { add } = useCart();
  const out = product.stock <= 0;

  return (
    <Button size="sm" className={className} disabled={out} onClick={() => add(product)}>
      <ShoppingCart className="h-4 w-4" />
      {out ? "Out of stock" : "Add"}
    </Button>
  );
}