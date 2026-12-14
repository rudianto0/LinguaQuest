import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { handleApiError } from "@/lib/api";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username minimal 3 karakter.")
  .max(20, "Username maksimal 20 karakter.")
  .regex(/^[a-z0-9_]+$/, "Username hanya boleh huruf kecil, angka, dan underscore.");

const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function GET(request: Request) {
  try {
    const limit = checkRateLimit(`username-availability:${clientIp(request)}`, 30, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
        { status: 429, headers: { ...NO_STORE, "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    const raw = new URL(request.url).searchParams.get("username") ?? "";
    const parsed = usernameSchema.safeParse(raw);

    if (!parsed.success || parsed.data.length < 3) {
      return NextResponse.json(
        {
          username: raw.trim().toLowerCase(),
          available: false,
          reason: "invalid",
          message: parsed.success ? "Username minimal 3 karakter." : parsed.error.issues[0]?.message,
        },
        { headers: NO_STORE },
      );
    }

    const username = parsed.data;
    const rows = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
    const available = rows.length === 0;

    return NextResponse.json(
      {
        username,
        available,
        reason: available ? null : "taken",
        message: available ? "Username tersedia." : "Username sudah digunakan.",
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
