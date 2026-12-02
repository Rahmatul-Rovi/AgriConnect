import { PackageOpen } from "lucide-react";
import { sql } from "@/lib/db";
import { taka, categoryEmoji } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import ProductToggle from "@/components/admin/ProductToggle";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await sql`
    SELECT p.id, p.name, p.price, p.unit, p.stock, p.image_url, p.is_active,
           s.store_name, s.status AS seller_status,
           c.name AS category_name, c.slug AS category_slug
    FROM products p
    JOIN sellers s ON s.id = p.seller_id
    LEFT JOIN categories c ON c.id = p.category_id
    ORDER BY p.created_at DESC`;

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${products.length} product${products.length === 1 ? "" : "s"} across all sellers`}
      />

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <PackageOpen className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No products yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface-muted text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Seller</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Stock</th>
                <th className="px-5 py-3 font-semibold">Visibility</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-50 text-xl">
                        {p.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
                        ) : (
                          categoryEmoji(p.category_slug)
                        )}
                      </span>
                      <div>
                        <p className="font-semibold text-ink">{p.name}</p>
                        <p className="text-xs text-ink-muted">{p.category_name ?? "Uncategorized"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-ink">{p.store_name}</p>
                    {p.seller_status !== "approved" && (
                      <p className="text-xs font-semibold capitalize text-amber-600">Seller {p.seller_status}</p>
                    )}
                  </td>
                  <td className="px-5 py-3 font-medium text-ink">
                    {taka(p.price)} <span className="text-xs text-ink-muted">/ {p.unit}</span>
                  </td>
                  <td className="px-5 py-3 text-ink">{p.stock}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        p.is_active ? "bg-primary-50 text-primary-700" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.is_active ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <ProductToggle productId={p.id} isActive={p.is_active} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}