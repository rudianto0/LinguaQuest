import { NextResponse } from "next/server";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getApiAdmin, handleApiError } from "@/lib/api";

export async function GET(request: Request) {
  try {
    await getApiAdmin();
    const url = new URL(request.url);
    const query = (url.searchParams.get("q") ?? "").trim();
    const status = url.searchParams.get("status") ?? "all";

    const filters = [eq(users.role, "user")];
    if (query) {
      const pattern = `%${query}%`;
      filters.push(or(ilike(users.displayName, pattern), ilike(users.username, pattern))!);
    }
    if (status === "active") filters.push(eq(users.isActive, true));
    if (status === "inactive") filters.push(eq(users.isActive, false));

    const [rows, stats] = await Promise.all([
      db
        .select({
          id: users.id,
          displayName: users.displayName,
          username: users.username,
          isActive: users.isActive,
          mustChangePassword: users.mustChangePassword,
          placementCompleted: users.placementCompleted,
          maxUnlockedLevel: users.maxUnlockedLevel,
          totalXp: users.totalXp,
          currentStreak: users.currentStreak,
          lastActiveDate: users.lastActiveDate,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(and(...filters))
        .orderBy(desc(users.createdAt))
        .limit(200),
      db
        .select({
          total: sql<number>`count(*)::int`,
          active: sql<number>`count(*) filter (where ${users.isActive})::int`,
          inactive: sql<number>`count(*) filter (where not ${users.isActive})::int`,
        })
        .from(users)
        .where(eq(users.role, "user")),
    ]);

    return NextResponse.json({
      users: rows,
      stats: stats[0] ?? { total: 0, active: 0, inactive: 0 },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
