import { sql } from "./db";
import type { ProductRow } from "../components/shared/ProductCard";

export interface CategoryRow {
  name: string;
  slug: string;
  total: number;
}

export async function getCategoriesWithCount() {
  const rows = await sql`
    SELECT c.name, c.slug, COUNT(p.id)::int AS total
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id AND p.is_active
    GROUP BY c.id
    ORDER BY c.name`;
  return rows as CategoryRow[];
}

export async function getLatestProducts(limit = 8) {
  const rows = await sql`
    SELECT p.id, p.name, p.price, p.unit, p.stock, p.image_url,
           s.store_name, c.slug AS category_slug
    FROM products p
    JOIN sellers s ON s.id = p.seller_id AND s.status = 'approved'
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.is_active AND p.stock > 0
    ORDER BY p.created_at DESC
    LIMIT ${limit}`;
  return rows as ProductRow[];
}

export async function getMarketStats() {
  const [row] = await sql`
    SELECT
      (SELECT COUNT(*) FROM sellers WHERE status = 'approved')::int AS sellers,
      (SELECT COUNT(*) FROM products WHERE is_active)::int AS products`;
  return row as { sellers: number; products: number };
}