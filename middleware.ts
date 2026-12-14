import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  getHomeRouteByRole,
  type UserRole,
} from "@/lib/session-token";

const PUBLIC_EXACT = new Set(["/", "/catalog", "/bantuan", "/login", "/register"]);

function isPublicPage(pathname: string): boolean {
  if (PUBLIC_EXACT.has(pathname)) return true;
  if (pathname.startsWith("/catalog/")) return true;
  // /listing/[id] and /listing/[id]/siteplan are public; /listing/[id]/siteplan/builder is PROTECTED
  if (/^\/listing\/[^/]+(\/siteplan)?$/.test(pathname)) return true;
  return false;
}

function getRequiredRolesForPage(pathname: string): UserRole[] | null {
  if (
    pathname === "/dashboard" || pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/target-rumah") ||
    pathname.startsWith("/wallet") ||
    pathname.startsWith("/referral") ||
    pathname.startsWith("/affiliate") ||
    pathname.startsWith("/profil") ||
    pathname.startsWith("/pengaturan") ||
    pathname.startsWith("/upgrade") ||
    pathname.startsWith("/kyc")
  ) {
    return ["USER"];
  }
  if (pathname === "/bank" || pathname.startsWith("/bank/")) {
    return ["BANK"];
  }
  if (pathname === "/developer" || pathname.startsWith("/developer/")) {
    return ["DEVELOPER"];
  }
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/approvals") ||
    pathname.startsWith("/coretax") ||
    pathname.startsWith("/support-tickets")
  ) {
    return ["ADMIN"];
  }
  if (
    pathname.startsWith("/properties") ||
    /^\/listing\/[^/]+\/siteplan\/builder/.test(pathname)
  ) {
    return ["DEVELOPER", "ADMIN"];
  }
  if (pathname === "/transactions" || pathname.startsWith("/transactions/") || pathname.startsWith("/booking/")) {
    return ["USER", "DEVELOPER", "ADMIN"];
  }
  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Skip Next internals and static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png" ||
    pathname === "/apple-icon.png"
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // 1. API route protection
  if (pathname.startsWith("/api/")) {
    if (
      pathname.startsWith("/api/auth/") ||
      pathname === "/api/ai/chat" ||
      (pathname.startsWith("/api/public/") && request.method === "GET")
    ) {
      return NextResponse.next();
    }
    if (pathname === "/api/support/tickets" && request.method === "POST") {
      return NextResponse.next();
    }

    if (!session) {
      return NextResponse.json(
        { error: "Autentikasi diperlukan. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    if (
      (pathname.startsWith("/api/admin/") ||
        pathname.startsWith("/api/approvals") ||
        pathname === "/api/support/tickets") &&
      session.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { error: "Akses ditolak: Endpoint khusus Admin." },
        { status: 403 }
      );
    }

    if (
      pathname.startsWith("/api/developer/") &&
      session.role !== "DEVELOPER" &&
      session.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { error: "Akses ditolak: Endpoint khusus Developer atau Admin." },
        { status: 403 }
      );
    }

    if (pathname.startsWith("/api/bank/") && session.role !== "BANK") {
      return NextResponse.json(
        { error: "Akses ditolak: Endpoint khusus Admin Bank." },
        { status: 403 }
      );
    }

    if (pathname.startsWith("/api/member/") && session.role !== "USER") {
      return NextResponse.json(
        { error: "Akses ditolak: Endpoint khusus Member." },
        { status: 403 }
      );
    }

    if (pathname.startsWith("/api/target-house") && session.role !== "USER") {
      return NextResponse.json(
        { error: "Akses ditolak: Fitur Target Rumah hanya untuk Member." },
        { status: 403 }
      );
    }

    return NextResponse.next();
  }

  // 2. Public pages
  if (isPublicPage(pathname)) {
    // Redirect already-authenticated users away from /login or /register to their dashboard
    if (session && (pathname === "/login" || pathname === "/register")) {
      return NextResponse.redirect(new URL(getHomeRouteByRole(session.role), request.url));
    }
    return NextResponse.next();
  }

  // 3. Protected pages: require authentication
  const requiredRoles = getRequiredRolesForPage(pathname);
  if (requiredRoles) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (!requiredRoles.includes(session.role)) {
      return NextResponse.redirect(new URL(getHomeRouteByRole(session.role), request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
