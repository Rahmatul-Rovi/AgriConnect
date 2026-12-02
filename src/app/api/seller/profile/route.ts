import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import { profileSchema } from "@/lib/validators";

export async function PATCH(req: Request) {
  const seller = await getCurrentSeller();
  if (!seller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = profileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const d = parsed.data;

  await sql`
    UPDATE sellers
    SET store_name = ${d.storeName}, description = ${d.description ?? null},
        address = ${d.address ?? null}, logo_url = ${d.logoUrl ?? null}
    WHERE id = ${seller.id}`;

  return NextResponse.json({ ok: true });
}