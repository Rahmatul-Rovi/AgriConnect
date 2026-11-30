import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  const hash = await bcrypt.hash("Admin@123", 10);

  await sql`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ('Super Admin', 'admin@agriconnect.com', ${hash}, 'admin')
    ON CONFLICT (email) DO NOTHING`;

  const categories = [
    ["Rice & Grains", "rice-grains"],
    ["Vegetables", "vegetables"],
    ["Fruits", "fruits"],
    ["Fish & Meat", "fish-meat"],
    ["Dairy & Eggs", "dairy-eggs"],
    ["Spices", "spices"],
    ["Seeds & Fertilizer", "seeds-fertilizer"],
  ];
  for (const [name, slug] of categories) {
    await sql`INSERT INTO categories (name, slug) VALUES (${name}, ${slug}) ON CONFLICT (slug) DO NOTHING`;
  }

  const existing = await sql`SELECT id FROM commission_settings WHERE seller_id IS NULL LIMIT 1`;
  if (existing.length === 0) {
    await sql`INSERT INTO commission_settings (type, value) VALUES ('percentage', 5)`;
  }

  console.log("✅ Seed done. Admin: admin@agriconnect.com / Admin@123");
}

main();