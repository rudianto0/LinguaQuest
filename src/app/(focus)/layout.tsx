import { requireUser } from "@/lib/auth";
import { IdleSessionGuard } from "@/components/session/IdleSessionGuard";
import { SESSION_IDLE_SECONDS, SESSION_WARNING_SECONDS } from "@/lib/session-config";

export default async function FocusLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <div className="min-h-dvh overflow-x-clip">
      <IdleSessionGuard
        idleMs={SESSION_IDLE_SECONDS * 1000}
        warningMs={SESSION_WARNING_SECONDS * 1000}
      />
      {children}
    </div>
  );
}
