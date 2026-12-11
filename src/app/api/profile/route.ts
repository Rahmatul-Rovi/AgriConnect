import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

const allowedAvatar = (u: string) =>
  u.startsWith("https://res.cloudinary.com/") || u.startsWith("https://lh3.googleusercontent.com/");

const schema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  phone: z.string().trim().max(20).nullable().optional(),
  address: z.string().trim().max(200).nullable().optional(),
  avatarUrl: z.string().url().refine(allowedAvatar, "Invalid image").nullable().optional(),
});

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  const phone = d.phone || null;
  if (phone && !/^01[3-9]\d{8}$/.test(phone)) {
    return NextResponse.json({ error: "Enter a valid phone number (01XXXXXXXXX)" }, { status: 400 });
  }

  await sql`
    UPDATE users
    SET name = ${d.name}, phone = ${phone}, address = ${d.address || null}, avatar_url = ${d.avatarUrl ?? null}
    WHERE id = ${session.userId}`;

  return NextResponse.json({ ok: true });
}