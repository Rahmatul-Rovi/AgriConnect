import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(6, "New password must be at least 6 characters").max(72),
});

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const [user] = await sql`SELECT password_hash FROM users WHERE id = ${session.userId}`;
  if (!user?.password_hash) {
    return NextResponse.json({ error: "This account uses Google login" }, { status: 400 });
  }

  const ok = await bcrypt.compare(parsed.data.currentPassword, user.password_hash);
  if (!ok) return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });

  const hash = await bcrypt.hash(parsed.data.newPassword, 10);
  await sql`UPDATE users SET password_hash = ${hash} WHERE id = ${session.userId}`;

  return NextResponse.json({ ok: true });
}