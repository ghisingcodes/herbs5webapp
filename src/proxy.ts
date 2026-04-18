// src/proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("__session")?.value;

  const protectedPaths = ["/dashboard", "/users", "/products"];

  if (!protectedPaths.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);

    const role = decodedClaims.role || decodedClaims.userType || "user";

    // Role restriction example
    if (role === "manager" && !pathname.startsWith("/products")) {
      return NextResponse.redirect(new URL("/products", request.url));
    }

    return NextResponse.next();
  } catch (err) {
    console.error("Session verification failed:", err);
    return NextResponse.redirect(new URL("/", request.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/users/:path*", "/products/:path*"]
};