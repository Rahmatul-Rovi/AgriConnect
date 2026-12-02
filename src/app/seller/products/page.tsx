import Link from "next/link";
import { Plus, Pencil, PackageOpen } from "lucide-react";
import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import { taka, categoryEmoji } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import DeleteButton from "@/components/seller/DeleteButton";

export const dynamic = "force-dynamic";

export default async function SellerProductsPage() {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  const products = await sql`
    SELECT p.id, p.name, p.price, p.unit, p.stock, p.image_url, p.is_active,
           c.name AS category_name, c.slug AS category_slug
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.seller_id = ${seller.id}
    ORDER BY p.created_at DESC`;

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${products.length} product${products.length === 1 ? "" : "s"} in your store`}
        action={
          seller.status === "approved" && (
            <Link
              href="/seller/products/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" /> Add product
            </Link>
          )
        }
      />

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <PackageOpen className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No products yet</p>
          <p className="mt-1 text-sm text-ink-muted">
            {seller.status === "approved"
              ? "Add your first product to start selling."
              : "You can add products after your store is approved."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-surface-muted text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Stock</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-surface-muted/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-50 text-2xl">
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
                  <td className="px-5 py-3 font-medium text-ink">
                    {taka(p.price)} <span className="text-xs text-ink-muted">/ {p.unit}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={
                        p.stock === 0 ? "font-semibold text-red-600" : p.stock <= 10 ? "font-semibold text-amber-600" : "text-ink"
                      }
                    >
                      {p.stock} {p.unit}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        p.is_active ? "bg-primary-50 text-primary-700" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.is_active ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/seller/products/${p.id}/edit`}
                        className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-primary-50 hover:text-primary-700"
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                     <DeleteButton
  endpoint={`/api/seller/products/${p.id}`}
  title="Delete product?"
  successText="Product deleted"
  confirmText={`"${p.name}" will be permanently removed. This cannot be undone.`}
/>
                    </div>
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