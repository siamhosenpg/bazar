// src/middleware.ts

import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { ROLES } from "@/constants";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Admin route এ গেলে admin role চেক করো
    if (pathname.startsWith("/admin") && token?.role !== ROLES.ADMIN) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Banned user কে block করো
    if (token?.isBanned) {
      return NextResponse.redirect(new URL("/banned", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Token থাকলেই authorized (role check উপরে করা হয়েছে)
      authorized: ({ token }) => !!token,
    },
  },
);

// কোন routes protect করা হবে
export const config = {
  matcher: ["/admin/:path*", "/user/:path*"],
};
