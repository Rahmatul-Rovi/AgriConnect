import { SignJWT, jwtVerify } from "jose";

export type Role = "admin" | "seller" | "customer";

export interface Session {
  userId: number;
  role: Role;
  name: string;
  email?: string;
  avatarUrl?: string | null;
}

export const COOKIE_NAME = "agri_token";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

export async function signToken(session: Session) {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as Session;
  } catch {
    return null;
  }
}