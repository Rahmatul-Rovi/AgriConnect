import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { sql } from "@/lib/db";
import { signToken } from "@/lib/jwt";
import { setSessionCookie, homeForRole } from "@/lib/auth";
import { notify } from "@/lib/notify";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Enter a valid phone number (01XXXXXXXXX)")
    .optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name, password, phone } = parsed.data;
  const email = parsed.data.email.toLowerCase().trim();

  const exists = await sql`SELECT id FROM users WHERE email = ${email}`;
  if (exists.length > 0) {
    return NextResponse.json({ error: "This email is already registered" }, { status: 409 });
  }

  const hash = await bcrypt.hash(password, 10);
  const [user] = await sql`
    INSERT INTO users (name, email, password_hash, phone, role)
    VALUES (${name}, ${email}, ${hash}, ${phone ?? null}, 'customer')
    RETURNING id, name, role`;

  await notify({
    userId: user.id,
    type: "welcome",
    title: "Welcome to AgriConnect!",
    message: "Browse fresh products from trusted sellers, or apply to open your own store.",
    link: "/products",
  });

  const token = await signToken({ userId: user.id, role: user.role, name: user.name });
  await setSessionCookie(token);

  return NextResponse.json({ redirect: homeForRole(user.role) });
}