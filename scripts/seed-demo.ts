import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL!);

const sellers = [
  { name: "Rahim Uddin", email: "rahim@demo.com", store: "Rahim Agro Farm", address: "Bogura" },
  { name: "Karim Hossain", email: "karim@demo.com", store: "Karim Fresh Supply", address: "Rajshahi" },
  { name: "Salma Begum", email: "salma@demo.com", store: "Salma Organic Store", address: "Jessore" },
];

// [sellerIndex, categorySlug, name, price, unit, stock]
const products: [number, string, string, number, string, number][] = [
  [0, "rice-grains", "Miniket Rice", 68, "kg", 500],
  [0, "rice-grains", "Nazirshail Rice", 78, "kg", 300],
  [0, "vegetables", "Fresh Potato", 35, "kg", 400],
  [0, "vegetables", "Red Onion", 55, "kg", 8],
  [1, "vegetables", "Tomato", 60, "kg", 120],
  [1, "fruits", "Himsagar Mango", 120, "kg", 200],
  [1, "fruits", "Banana (Sagor)", 70, "dozen", 90],
  [1, "spices", "Turmeric Powder", 320, "kg", 60],
  [2, "dairy-eggs", "Farm Eggs", 140, "dozen", 150],
  [2, "dairy-eggs", "Pure Cow Milk", 90, "litre", 5],
  [2, "fish-meat", "Rui Fish", 280, "kg", 70],
  [2, "seeds-fertilizer", "Hybrid Tomato Seeds", 450, "pack", 40],
];

async function main() {
  const hash = await bcrypt.hash("Seller@123", 10);
  const sellerIds: number[] = [];

  for (const s of sellers) {
    await sql`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (${s.name}, ${s.email}, ${hash}, 'seller')
      ON CONFLICT (email) DO NOTHING`;
    const [u] = await sql`SELECT id FROM users WHERE email = ${s.email}`;

    await sql`
      INSERT INTO sellers (user_id, store_name, address, status)
      VALUES (${u.id}, ${s.store}, ${s.address}, 'approved')
      ON CONFLICT (user_id) DO NOTHING`;
    const [sel] = await sql`SELECT id FROM sellers WHERE user_id = ${u.id}`;
    sellerIds.push(sel.id);
  }

  for (const [si, slug, name, price, unit, stock] of products) {
    const [cat] = await sql`SELECT id FROM categories WHERE slug = ${slug}`;
    const dup = await sql`SELECT id FROM products WHERE seller_id = ${sellerIds[si]} AND name = ${name}`;
    if (dup.length) continue;
    await sql`
      INSERT INTO products (seller_id, category_id, name, price, unit, stock)
      VALUES (${sellerIds[si]}, ${cat.id}, ${name}, ${price}, ${unit}, ${stock})`;
  }

  console.log("✅ Demo data ready. Seller login: rahim@demo.com / Seller@123");
}

main();