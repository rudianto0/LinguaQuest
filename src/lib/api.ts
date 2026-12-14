import { NextResponse } from "next/server";
import { resolveSession } from "./auth";
import { LEVEL_ORDER } from "./level-guard";
import type { LevelCode as LevelCodeType } from "./curriculum/types";
import type { User } from "@/db/schema";

export class ApiError extends Error {
  status: number;
  extra?: Record<string, unknown>;

  constructor(message: string, status = 400, extra?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export function apiError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return apiError(error.message, error.status, error.extra);
  }
  console.error("[api]", error);
  return apiError("Terjadi kesalahan pada server. Coba lagi.", 500);
}

export type ApiUser = User & { maxUnlockedLevel: LevelCodeType; currentLevel: LevelCodeType };

function sessionErrorMessage(reason: string | null): string {
  if (reason === "idle") return "Sesi berakhir karena tidak ada aktivitas. Silakan login kembali.";
  return "Sesi Anda telah berakhir. Silakan login kembali.";
}

export async function getApiUser(): Promise<ApiUser> {
  const { user, reason } = await resolveSession();
  if (!user) throw new ApiError(sessionErrorMessage(reason), 401, { code: "SESSION_EXPIRED", reason });
  if (!user.isActive) throw new ApiError("Akun Anda sedang dinonaktifkan oleh admin.", 403);
  const maxUnlockedLevel = LEVEL_ORDER.includes(user.maxUnlockedLevel as LevelCodeType)
    ? (user.maxUnlockedLevel as LevelCodeType)
    : "A1";
  const currentLevel = LEVEL_ORDER.includes(user.currentLevel as LevelCodeType)
    ? (user.currentLevel as LevelCodeType)
    : maxUnlockedLevel;
  return { ...user, maxUnlockedLevel, currentLevel };
}

export async function getApiAdmin(): Promise<ApiUser> {
  const user = await getApiUser();
  if (user.role !== "admin") throw new ApiError("Akses khusus admin.", 403);
  return user;
}

/** Basic same-origin check for mutation endpoints (defense in depth on top of SameSite=Lax). */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("host");
  try {
    if (new URL(origin).host !== host) {
      throw new ApiError("Permintaan lintas situs ditolak.", 403);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("Origin tidak valid.", 403);
  }
}
