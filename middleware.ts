import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin/login")) return NextResponse.next();
  const token = req.cookies.get("pkl_admin")?.value;
  const key = process.env.ADMIN_SESSION_SECRET;
  if (token && key) {
    try { await jwtVerify(token, new TextEncoder().encode(key)); return withNoIndex(NextResponse.next()); } catch { /* fall through */ }
  }
  return NextResponse.redirect(new URL("/admin/login/", req.url));
}

const withNoIndex = (r: NextResponse) => { r.headers.set("X-Robots-Tag", "noindex, nofollow"); return r; };

export const config = { matcher: ["/admin/:path*"] };
