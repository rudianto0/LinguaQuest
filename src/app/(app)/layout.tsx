import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getTodayActivity } from "@/lib/progress";
import { AppShell } from "@/components/AppShell";
import type { LevelCode } from "@/lib/level-guard";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "user" && !user.placementCompleted) redirect("/placement");

  const today = await getTodayActivity(user.id);

  return (
    <AppShell
      user={{
        displayName: user.displayName,
        username: user.username,
        role: user.role,
        currentLevel: user.currentLevel as LevelCode,
        maxUnlockedLevel: user.maxUnlockedLevel as LevelCode,
        totalXp: user.totalXp,
        currentStreak: user.currentStreak,
        dailyGoalXp: user.dailyGoalXp,
        mustChangePassword: user.mustChangePassword,
      }}
      todayXp={today?.xpEarned ?? 0}
    >
      {children}
    </AppShell>
  );
}
