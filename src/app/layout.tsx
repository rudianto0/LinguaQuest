import type { Metadata, Viewport } from "next";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/500.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "@fontsource/nunito/900.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LinguaQuest — Belajar Bahasa Inggris dari A1 sampai C2",
    template: "%s · LinguaQuest",
  },
  description:
    "Aplikasi belajar bahasa Inggris gamifikasi dengan kurikulum CEFR A1–C2, placement test, latihan audio, mistake bank, dan simulasi TOEFL ITP. 100% gratis.",
  applicationName: "LinguaQuest",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#58CC02",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
