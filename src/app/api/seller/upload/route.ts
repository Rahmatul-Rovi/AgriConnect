import { NextResponse } from "next/server";
import { getCurrentSeller } from "@/lib/seller";
import { uploadImage } from "@/lib/cloudinary";

export const runtime = "nodejs";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const seller = await getCurrentSeller();
  if (!seller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (seller.status === "suspended") {
    return NextResponse.json({ error: "Your store is suspended" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: "Only JPG, PNG or WEBP images are allowed" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Image must be under 4 MB" }, { status: 400 });
  }

  try {
    const url = await uploadImage(Buffer.from(await file.arrayBuffer()), `agriconnect/sellers/${seller.id}`);
    return NextResponse.json({ url });
  } catch (err) {
    console.error("Cloudinary error:", err);
    return NextResponse.json({ error: "Image upload failed. Check Cloudinary keys." }, { status: 500 });
  }
}