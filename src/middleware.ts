import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifyToken } from "./lib/jwt";


export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifyToken(token) : null;

  const toLogin = () => {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  };

  if (pathname.startsWith("/admin")) {
    if (!session) return toLogin();
    if (session.role !== "admin") return NextResponse.redirect(new URL("/", req.url));
  }

  if (pathname.startsWith("/seller")) {
    if (!session) return toLogin();
    if (session.role !== "seller") return NextResponse.redirect(new URL("/", req.url));
  }

  if (pathname.startsWith("/checkout") || pathname.startsWith("/orders")) {
    if (!session) return toLogin();
  }

  if ((pathname === "/login" || pathname === "/register") && session) {
    const home = session.role === "admin" ? "/admin" : session.role === "seller" ? "/seller" : "/";
    return NextResponse.redirect(new URL(home, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/seller/:path*", "/checkout/:path*", "/orders/:path*", "/login", "/register"],
};