import Link from "next/link";
import clsx from "clsx";
import { Search } from "lucide-react";
import { sql } from "../../../lib/db";
import ProductCard, { type ProductRow } from "../../../components/shared/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; seller?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || null;
  const category = sp.category || null;
  const sort = sp.sort || "newest";
  const sellerId = Number.isInteger(Number(sp.seller)) && Number(sp.seller) > 0 ? Number(sp.seller) : null;
  const sellerInfo = sellerId
    ? (await sql`SELECT store_name FROM sellers WHERE id = ${sellerId} AND status = 'approved'`)[0]
    : null;

  const categories = await sql`SELECT name, slug FROM categories ORDER BY name`;

  const products = (await sql`
    SELECT p.id, p.name, p.price, p.unit, p.stock, p.image_url,
           s.store_name, c.slug AS category_slug
    FROM products p
    JOIN sellers s ON s.id = p.seller_id AND s.status = 'approved'
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.is_active
      AND (${q}::text IS NULL OR p.name ILIKE '%' || ${q}::text || '%')
      AND (${category}::text IS NULL OR c.slug = ${category}::text)
      AND (${sellerId}::int IS NULL OR s.id = ${sellerId}::int)
    ORDER BY
      CASE WHEN ${sort}::text = 'price_asc'  THEN p.price END ASC,
      CASE WHEN ${sort}::text = 'price_desc' THEN p.price END DESC,
      p.created_at DESC`) as ProductRow[];

  const chip = (active: boolean) =>
    clsx(
      "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
      active
        ? "border-primary-600 bg-primary-600 text-white"
        : "border-line bg-white text-ink-muted hover:border-primary-300 hover:text-primary-800"
    );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-ink">All products</h1>
      <p className="mt-1 text-ink-muted">{products.length} products found</p>

      {sellerInfo && (
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-primary-200 bg-primary-50 px-5 py-3">
          <p className="text-sm text-primary-900">
            Showing products from <span className="font-bold">{sellerInfo.store_name}</span>
          </p>
          <Link href="/products" className="text-sm font-semibold text-primary-700 hover:underline">
            Clear
          </Link>
        </div>
      )}

      <form className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search products..."
            className="w-full rounded-xl bg-surface-muted py-2.5 pl-10 pr-4 text-sm focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-100"
          />
        </div>
        {category && <input type="hidden" name="category" value={category} />}
        {sellerId && <input type="hidden" name="seller" value={sellerId} />}
        <select
          name="sort"
          defaultValue={sort}
          className="rounded-xl bg-surface-muted px-4 py-2.5 text-sm focus:outline-none focus:ring-4 focus:ring-primary-100"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
        <button className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700">
          Apply
        </button>
      </form>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/products" className={chip(!category)}>All</Link>
        {categories.map((c) => (
          <Link key={c.slug} href={`/products?category=${c.slug}`} className={chip(category === c.slug)}>
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <p className="text-lg font-semibold text-ink">No products found</p>
          <p className="mt-1 text-sm text-ink-muted">Try a different search or category.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </main>
  );
}