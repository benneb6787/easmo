import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { LOGIN_CLEAR_SESSION_PARAM } from "@/lib/auth/login-redirect";

/** 쿠키 없이 접근 가능 (실제 세션 검증은 (main)/layout·API) */
const PUBLIC_PATHS = ["/login", "/register", "/forgot-password"] as const;

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

function hasSessionCookie(request: NextRequest): boolean {
  return Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.next();
  }

  const sessionPresent = hasSessionCookie(request);

  if (isPublicPath(pathname)) {
    const clearing = request.nextUrl.searchParams.get(LOGIN_CLEAR_SESSION_PARAM) === "1";
    if (sessionPresent && !clearing) {
      return NextResponse.redirect(new URL("/home", request.url));
    }
    return NextResponse.next();
  }

  if (!sessionPresent) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_next/webpack-hmr|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};