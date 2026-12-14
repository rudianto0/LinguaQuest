import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser, redirectTargetForUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Masuk" };

function noticeForReason(reason?: string): string | null {
  switch (reason) {
    case "idle":
      return "Sesi berakhir karena tidak ada aktivitas. Silakan masuk kembali.";
    case "revoked":
    case "expired":
      return "Sesi Anda telah berakhir. Silakan masuk kembali.";
    case "logout":
      return "Anda telah keluar. Sampai jumpa lagi!";
    case "invalid":
      return "Silakan masuk kembali untuk melanjutkan.";
    default:
      return null;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reason?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(redirectTargetForUser(user));

  const params = await searchParams;
  const initialError =
    params.error === "inactive" ? "Akun Anda sedang dinonaktifkan oleh admin." : null;

  return <LoginForm initialError={initialError} initialNotice={noticeForReason(params.reason)} />;
}
