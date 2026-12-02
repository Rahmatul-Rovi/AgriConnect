import { sql } from "@/lib/db";
import { categoryEmoji } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import CategoryForm from "@/components/admin/CategoryForm";
import DeleteButton from "@/components/seller/DeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await sql`
    SELECT c.id, c.name, c.slug, COUNT(p.id)::int AS products
    FROM categories c LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id ORDER BY c.name`;

  return (
    <>
      <PageHeader title="Categories" subtitle="Sellers choose from these categories when adding products." />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="h-fit rounded-2xl border border-line bg-white p-6">
          <h2 className="font-semibold text-ink">Add category</h2>
          <p className="mb-5 text-sm text-ink-muted">New categories appear instantly for sellers and customers.</p>
          <CategoryForm />
        </section>

        <section className="rounded-2xl border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">All categories ({categories.length})</h2>
          </div>
          <ul className="divide-y divide-line">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-xl">
                    {categoryEmoji(c.slug)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-muted">{c.products} products</p>
                  </div>
                </div>
                <DeleteButton
                  endpoint={`/api/admin/categories/${c.id}`}
                  confirmText={`Delete category "${c.name}"? Its ${c.products} product(s) will become Uncategorized.`}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}