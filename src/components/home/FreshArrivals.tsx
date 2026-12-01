
import ProductCard, { ProductRow } from "../shared/ProductCard";
import SectionHeading from "./SectionHeading";

export default function FreshArrivals({ products }: { products: ProductRow[] }) {
  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <SectionHeading
        eyebrow="New"
        title="Fresh arrivals"
        subtitle="Latest products from our sellers"
        href="/products"
      />

      {products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-14 text-center">
          <p className="text-lg font-semibold text-ink">No products yet</p>
          <p className="mt-1 text-sm text-ink-muted">Sellers will list their products soon.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}