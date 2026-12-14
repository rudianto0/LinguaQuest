import { requireUser } from "@/lib/auth";

export default async function FocusLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <div className="min-h-dvh">{children}</div>;
}
