import { NextResponse } from "next/server";
import { sql } from "./db";
import { getSession } from "./auth";

export interface SellerRow {
  id: number;
  user_id: number;
  store_name: string;
  description: string | null;
  address: string | null;
  logo_url: string | null;
  status: "pending" | "approved" | "suspended";
}

export async function getCurrentSeller(): Promise<SellerRow | null> {
  const session = await getSession();
  if (!session || session.role !== "seller") return null;
  const rows = await sql`
    SELECT id, user_id, store_name, description, address, logo_url, status
    FROM sellers WHERE user_id = ${session.userId}`;
  return (rows[0] as SellerRow | undefined) ?? null;
}

// API route er guard: approved seller chara kono write hobe na
export async function sellerGuard(): Promise<
  { seller: SellerRow; error: null } | { seller: null; error: NextResponse }
> {
  const seller = await getCurrentSeller();
  if (!seller) {
    return { seller: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (seller.status !== "approved") {
    return {
      seller: null,
      error: NextResponse.json({ error: "Your store is not approved yet" }, { status: 403 }),
    };
  }
  return { seller, error: null };
}