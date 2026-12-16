import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({
  size = "md",
  href = "/",
  className,
}: {
  size?: "sm" | "md";
  href?: string | null;
  className?: string;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center rounded-xl bg-brand text-white shadow-sm dark:text-[#0F141E]",
          size === "md" ? "h-10 w-10" : "h-8 w-8",
        )}
      >
        <svg viewBox="0 0 24 24" fill="none" className={size === "md" ? "h-5 w-5" : "h-4 w-4"} aria-hidden>
          <path
            d="M4 5.5C4 4.67 4.67 4 5.5 4h9A3.5 3.5 0 0 1 18 7.5v2A3.5 3.5 0 0 1 14.5 13H9l-3.4 3.2c-.6.56-.6.06-.6-.6V13A1 1 0 0 1 4 12V5.5Z"
            fill="currentColor"
            opacity="0.95"
          />
          <path
            d="M19.5 9.5A3.5 3.5 0 0 1 23 13v2.5c0 .45-.1.88-.28 1.26l.78 2.44a.5.5 0 0 1-.63.63l-2.05-.66a3.5 3.5 0 0 1-2.32.83H14a3 3 0 0 1-3-3v-3a3.5 3.5 0 0 1 3.5-3.5h5Z"
            fill="currentColor"
            opacity="0.55"
          />
        </svg>
      </span>
      <span className={cn("font-display font-bold tracking-tight", size === "md" ? "text-lg sm:text-xl" : "text-sm sm:text-base")}>
        Lingua<span className="text-brand">Quest</span>
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="LinguaQuest home">
      {content}
    </Link>
  );
}
