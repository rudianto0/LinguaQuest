import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { onboardingTarget } from "@/lib/onboarding";
import { getTodayActivity } from "@/lib/progress";
import { AppShell } from "@/components/AppShell";
import { IdleSessionGuard } from "@/components/session/IdleSessionGuard";
import { SESSION_IDLE_SECONDS, SESSION_WARNING_SECONDS } from "@/lib/session-config";
import type { LevelCode } from "@/lib/level-guard";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const onboarding = onboardingTarget(user);
  if (onboarding) redirect(onboarding);

  const today = await getTodayActivity(user.id);

  return (
    <>
      <IdleSessionGuard
        idleMs={SESSION_IDLE_SECONDS * 1000}
        warningMs={SESSION_WARNING_SECONDS * 1000}
      />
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
    </>
  );
}
