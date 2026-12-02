import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import PageHeader from "@/components/seller/PageHeader";
import ProductForm from "@/components/seller/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  if (seller.status !== "approved") {
    return (
      <>
        <PageHeader title="Add product" />
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-900">
          You can add products after the admin approves your store.
        </div>
      </>
    );
  }

  const categories = (await sql`SELECT id, name FROM categories ORDER BY name`) as { id: number; name: string }[];

  return (
    <>
      <PageHeader title="Add product" subtitle="Fill in the details. Your product goes live immediately." />
      <ProductForm categories={categories} />
    </>
  );
}