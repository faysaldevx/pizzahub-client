import { NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";

// Next.js 16 "proxy" (formerly middleware). Runs on the server BEFORE a private page renders,
// so a logged-in user who reloads a private page stays on it (no flash to Sign In).
// NOTE: this only protects pages. Every API route is protected again on the Express server.

const ROLE_HOME = {
  admin: "/dashboard/admin",
  vendor: "/dashboard/vendor",
  customer: "/dashboard/customer",
};

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;

  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);

  // 1. Not logged in -> Sign In, then come back here
  if (!session?.user) {
    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(signInUrl);
  }

  // 2. Blocked users are sent to Sign In with a message
  if (session.user.isBlocked) {
    return NextResponse.redirect(new URL("/signin?blocked=1", request.url));
  }

  const role = session.user.role || "customer";
  const home = ROLE_HOME[role] || ROLE_HOME.customer;

  // 3. /dashboard -> the user's own dashboard
  if (pathname === "/dashboard" || pathname === "/dashboard/") {
    return NextResponse.redirect(new URL(home, request.url));
  }

  // 4. /dashboard/<role>/... must match the user's role
  if (pathname.startsWith("/dashboard/")) {
    const segment = pathname.split("/")[2]; // "admin" | "vendor" | "customer"
    if (segment !== role) {
      return NextResponse.redirect(new URL(home, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // "/menu/:path+" protects item details but keeps the Browse Menu page (/menu) public
  matcher: ["/dashboard", "/dashboard/:path*", "/menu/:path+", "/profile", "/payment/:path*"],
};
