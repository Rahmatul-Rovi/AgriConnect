import { cookies } from "next/headers";
import { sql } from "./db";
import { COOKIE_NAME, verifyToken, type Session } from "./jwt";

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const rows = await sql`SELECT name, role, email, avatar_url FROM users WHERE id = ${payload.userId}`;
  if (rows.length === 0) return null;

  return {
    userId: payload.userId,
    name: rows[0].name,
    role: rows[0].role,
    email: rows[0].email,
    avatarUrl: rows[0].avatar_url,
  };
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export function homeForRole(role: Session["role"]) {
  if (role === "admin") return "/admin";
  if (role === "seller") return "/seller";
  return "/";
}