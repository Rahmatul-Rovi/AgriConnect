import CartView from "@/components/cart/CartView";

export default function CartPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-ink">Shopping cart</h1>
      <CartView />
    </main>
  );
}