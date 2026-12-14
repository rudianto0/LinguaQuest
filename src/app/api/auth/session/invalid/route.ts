import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/jwt";

const SESSION_REASONS = new Set(["idle", "revoked", "expired", "invalid", "logout"]);

/**
 * Clears a stale cookie from a Server Component redirect.
 * Server Components cannot mutate cookies, so `redirect("/api/auth/session/invalid")`
 * bounces through this handler and lands on the login page.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawReason = url.searchParams.get("reason") ?? "invalid";

  const target = new URL(url.origin);
  target.pathname = "/login";
  if (rawReason === "inactive") {
    target.searchParams.set("error", "inactive");
  } else {
    target.searchParams.set("reason", SESSION_REASONS.has(rawReason) ? rawReason : "invalid");
  }

  const response = NextResponse.redirect(target);
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
