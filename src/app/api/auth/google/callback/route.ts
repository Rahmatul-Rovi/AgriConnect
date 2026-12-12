import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { signToken } from "@/lib/jwt";
import { setSessionCookie, homeForRole } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { getOrigin } from "@/lib/origin";

export async function GET(req: Request) {
  const origin = getOrigin(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const store = await cookies();
  const savedState = store.get("g_state")?.value;
  store.delete("g_state");
  const nextCookie = store.get("g_next")?.value;
  store.delete("g_next");

  const fail = (msg: string) => NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(msg)}`);

  if (url.searchParams.get("error")) return fail("Google login was cancelled.");
  if (!code || !state || state !== savedState) return fail("Google login failed. Please try again.");

  // 1) code -> access token
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: (process.env.GOOGLE_CLIENT_ID ?? "").trim(),
      client_secret: (process.env.GOOGLE_CLIENT_SECRET ?? "").trim(),
      redirect_uri: `${origin}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) {
    console.error("Google token error:", await tokenRes.text());
    return fail("Could not verify with Google.");
  }
  const { access_token } = await tokenRes.json();

  // 2) access token -> profile
  const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!profileRes.ok) return fail("Could not read your Google profile.");
  const profile = await profileRes.json();

  if (!profile.email || !profile.email_verified) return fail("Your Google email is not verified.");
  const email = String(profile.email).toLowerCase();

  // 3) find or create user
  const found = await sql`SELECT id, name, role FROM users WHERE email = ${email}`;
  let user = found[0];

  if (user) {
    await sql`
      UPDATE users
      SET google_id = COALESCE(google_id, ${profile.sub}),
          avatar_url = COALESCE(avatar_url, ${profile.picture ?? null})
      WHERE id = ${user.id}`;
  } else {
    const created = await sql`
      INSERT INTO users (name, email, google_id, avatar_url, role)
      VALUES (${profile.name ?? email.split("@")[0]}, ${email}, ${profile.sub}, ${profile.picture ?? null}, 'customer')
      RETURNING id, name, role`;
    user = created[0];

    await notify({
      userId: user.id,
      type: "welcome",
      title: "Welcome to AgriConnect!",
      message: "Browse fresh products from trusted sellers, or apply to open your own store.",
      link: "/products",
    });
  }

  const token = await signToken({ userId: user.id, role: user.role, name: user.name });
  await setSessionCookie(token);

  const safeNext = nextCookie && nextCookie.startsWith("/") && !nextCookie.startsWith("//") ? nextCookie : null;
  return NextResponse.redirect(`${origin}${safeNext ?? homeForRole(user.role)}`);
}