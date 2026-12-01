import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Store, MapPin, Truck, ShieldCheck } from "lucide-react";
import { getProductById, getRelatedProducts } from "@/lib/queries";
import { taka, categoryEmoji } from "@/lib/format";
import ProductCard from "@/components/shared/ProductCard";
import ProductPurchase from "@/components/shared/ProductPurchase";

export const dynamic = "force-dynamic";

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();

  const product = await getProductById(productId);
  if (!product) notFound();

  const related = await getRelatedProducts(product.category_id, product.id);
  const inStock = product.stock > 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
        <Link href="/" className="hover:text-primary-700">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-primary-700">Products</Link>
        {product.category_slug && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/products?category=${product.category_slug}`} className="hover:text-primary-700">
              {product.category_name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-line bg-primary-50">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-[8rem]">{categoryEmoji(product.category_slug)}</span>
          )}
        </div>

        {/* Info */}
        <div>
          {product.category_name && (
            <span className="inline-block rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
              {product.category_name}
            </span>
          )}
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{product.name}</h1>

          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
            <Store className="h-4 w-4" /> Sold by{" "}
            <span className="font-semibold text-ink">{product.store_name}</span>
          </p>

          <div className="mt-6 flex items-end gap-2">
            <span className="text-4xl font-bold text-primary-700">{taka(product.price)}</span>
            <span className="pb-1 text-ink-muted">/ {product.unit}</span>
          </div>

          <p className="mt-3">
            {inStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700">
                <span className="h-2 w-2 rounded-full bg-primary-500" /> In stock ({product.stock} {product.unit} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700">
                <span className="h-2 w-2 rounded-full bg-red-500" /> Out of stock
              </span>
            )}
          </p>

          <p className="mt-6 leading-relaxed text-ink-muted">
            {product.description || "No description provided by the seller."}
          </p>

          <div className="mt-8 border-t border-line pt-8">
            <ProductPurchase
              product={{
                productId: product.id,
                name: product.name,
                price: Number(product.price),
                unit: product.unit,
                imageUrl: product.image_url,
                storeName: product.store_name,
                stock: product.stock,
              }}
            />
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 text-sm">
              <Truck className="h-5 w-5 text-primary-600" /> Cash on delivery available
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 text-sm">
              <ShieldCheck className="h-5 w-5 text-primary-600" /> Approved seller
            </div>
          </div>

          {/* Seller card */}
          <div className="mt-6 rounded-2xl border border-line bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Seller</p>
            <div className="mt-3 flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white">
                <Store className="h-6 w-6" />
              </span>
              <div>
                <p className="font-semibold text-ink">{product.store_name}</p>
                {product.store_address && (
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-muted">
                    <MapPin className="h-3.5 w-3.5" /> {product.store_address}
                  </p>
                )}
                {product.store_description && (
                  <p className="mt-2 text-sm text-ink-muted">{product.store_description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-ink">You may also like</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}