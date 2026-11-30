import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { sql } from "@/src/lib/db";
import { signToken } from "@/src/lib/jwt";
import { homeForRole, setSessionCookie } from "@/src/lib/auth";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase().trim();
  const rows = await sql`SELECT id, name, role, password_hash FROM users WHERE email = ${email}`;
  const user = rows[0];

  if (user && !user.password_hash) {
  return NextResponse.json({ error: "This account uses Google login. Please click 'Continue with Google'." }, { status: 400 });
}
if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
  return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
}

  const token = await signToken({ userId: user.id, role: user.role, name: user.name });
  await setSessionCookie(token);

  return NextResponse.json({ redirect: homeForRole(user.role) });
}