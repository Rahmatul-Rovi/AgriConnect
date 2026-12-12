import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getOrigin } from "@/lib/origin";

export async function GET(req: Request) {
  const state = randomBytes(16).toString("hex");
  const origin = getOrigin(req);
  const next = new URL(req.url).searchParams.get("next");

  const params = new URLSearchParams({
    client_id: (process.env.GOOGLE_CLIENT_ID ?? "").trim(),
    redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: 600,
    path: "/",
  };

  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  res.cookies.set("g_state", state, cookieOpts);
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    res.cookies.set("g_next", next, cookieOpts);
  }
  return res;
}