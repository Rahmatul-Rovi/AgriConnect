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


export interface ProductDetail {
  id: number;
  name: string;
  description: string | null;
  price: string;
  unit: string;
  stock: number;
  image_url: string | null;
  category_id: number | null;
  category_name: string | null;
  category_slug: string | null;
  seller_id: number;
  store_name: string;
  store_address: string | null;
  store_description: string | null;
}

export async function getProductById(id: number) {
  const rows = await sql`
    SELECT p.id, p.name, p.description, p.price, p.unit, p.stock, p.image_url,
           p.category_id, c.name AS category_name, c.slug AS category_slug,
           s.id AS seller_id, s.store_name, s.address AS store_address,
           s.description AS store_description
    FROM products p
    JOIN sellers s ON s.id = p.seller_id AND s.status = 'approved'
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.id = ${id} AND p.is_active`;
  return rows[0] as ProductDetail | undefined;
}

export async function getRelatedProducts(categoryId: number | null, excludeId: number, limit = 4) {
  if (!categoryId) return [] as ProductRow[];
  const rows = await sql`
    SELECT p.id, p.name, p.price, p.unit, p.stock, p.image_url,
           s.store_name, c.slug AS category_slug
    FROM products p
    JOIN sellers s ON s.id = p.seller_id AND s.status = 'approved'
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.is_active AND p.stock > 0
      AND p.category_id = ${categoryId} AND p.id <> ${excludeId}
    ORDER BY p.created_at DESC
    LIMIT ${limit}`;
  return rows as ProductRow[];
}

export interface FeaturedSeller {
  id: number;
  store_name: string;
  address: string | null;
  logo_url: string | null;
  description: string | null;
  products: number;
}

export interface FeaturedSeller {
  id: number;
  store_name: string;
  address: string | null;
  logo_url: string | null;
  description: string | null;
  products: number;
}

export async function getFeaturedSellers(limit = 3) {
  const rows = await sql`
    SELECT s.id, s.store_name, s.address, s.logo_url, s.description,
           COUNT(p.id) FILTER (WHERE p.is_active)::int AS products
    FROM sellers s
    LEFT JOIN products p ON p.seller_id = s.id
    WHERE s.status = 'approved'
    GROUP BY s.id
    HAVING COUNT(p.id) FILTER (WHERE p.is_active) > 0
    ORDER BY products DESC, s.created_at DESC
    LIMIT ${limit}`;
  return rows as FeaturedSeller[];
}

export async function getSellerCount() {
  const [row] = await sql`
    SELECT COUNT(*)::int AS n FROM (
      SELECT s.id
      FROM sellers s
      JOIN products p ON p.seller_id = s.id AND p.is_active
      WHERE s.status = 'approved'
      GROUP BY s.id
    ) t`;
  return row.n as number;
}

export async function getAllSellers(q?: string | null) {
  const term = q?.trim() || null;
  const rows = await sql`
    SELECT s.id, s.store_name, s.address, s.logo_url, s.description,
           COUNT(p.id) FILTER (WHERE p.is_active)::int AS products
    FROM sellers s
    LEFT JOIN products p ON p.seller_id = s.id
    WHERE s.status = 'approved'
      AND (${term}::text IS NULL
           OR s.store_name ILIKE '%' || ${term}::text || '%'
           OR s.address ILIKE '%' || ${term}::text || '%'
           OR s.description ILIKE '%' || ${term}::text || '%')
    GROUP BY s.id
    HAVING COUNT(p.id) FILTER (WHERE p.is_active) > 0
    ORDER BY products DESC, s.store_name`;
  return rows as FeaturedSeller[];
}