import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import PageHeader from "@/components/seller/PageHeader";
import ProductForm, { type ProductFormValues } from "@/components/seller/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();

  const rows = await sql`
    SELECT id, name, category_id, description, price, unit, stock, image_url, is_active
    FROM products WHERE id = ${productId} AND seller_id = ${seller.id}`;
  if (rows.length === 0) notFound();

  const categories = (await sql`SELECT id, name FROM categories ORDER BY name`) as { id: number; name: string }[];

  return (
    <>
      <PageHeader title="Edit product" subtitle={rows[0].name} />
      <ProductForm categories={categories} product={rows[0] as ProductFormValues} />
    </>
  );
}