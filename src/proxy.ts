import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("smilecare_session")?.value;

  const isAdminRoute = pathname.startsWith("/admin");
  const isPatientRoute = pathname.startsWith("/pasien");

  if (!isAdminRoute && !isPatientRoute) {
    return NextResponse.next();
  }

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("role", isAdminRoute ? "doctor" : "patient");
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifySessionToken(token);
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && session.role !== "DOCTOR") {
    return NextResponse.redirect(new URL("/pasien/dashboard", request.url));
  }

  if (isPatientRoute && session.role !== "PATIENT") {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/pasien/:path*"],
};
