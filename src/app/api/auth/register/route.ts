import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { sql } from "@/src/lib/db";
import { signToken } from "@/src/lib/jwt";
import { homeForRole, setSessionCookie } from "@/src/lib/auth";

const schema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    phone: z.string().optional(),
    role: z.enum(["customer", "seller"]),
    storeName: z.string().optional(),
    address: z.string().optional(),
  })
  .refine((d) => d.role !== "seller" || (d.storeName && d.storeName.length >= 2), {
    message: "Store name is required for sellers",
    path: ["storeName"],
  });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name, email, password, phone, role, storeName, address } = parsed.data;
  const cleanEmail = email.toLowerCase().trim();

  const exists = await sql`SELECT id FROM users WHERE email = ${cleanEmail}`;
  if (exists.length > 0) {
    return NextResponse.json({ error: "This email is already registered" }, { status: 409 });
  }

  const hash = await bcrypt.hash(password, 10);
  const [user] = await sql`
    INSERT INTO users (name, email, password_hash, phone, role)
    VALUES (${name}, ${cleanEmail}, ${hash}, ${phone ?? null}, ${role})
    RETURNING id, name, role`;

  if (role === "seller") {
    await sql`
      INSERT INTO sellers (user_id, store_name, address)
      VALUES (${user.id}, ${storeName!}, ${address ?? null})`;
  }

  const token = await signToken({ userId: user.id, role: user.role, name: user.name });
  await setSessionCookie(token);

  return NextResponse.json({ redirect: homeForRole(user.role) });
}