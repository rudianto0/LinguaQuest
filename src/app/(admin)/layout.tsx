import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { IdleSessionGuard } from "@/components/session/IdleSessionGuard";
import { SESSION_IDLE_SECONDS, SESSION_WARNING_SECONDS } from "@/lib/session-config";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <IdleSessionGuard
        idleMs={SESSION_IDLE_SECONDS * 1000}
        warningMs={SESSION_WARNING_SECONDS * 1000}
      />
      <AdminShell displayName={admin.displayName}>{children}</AdminShell>
    </>
  );
}
