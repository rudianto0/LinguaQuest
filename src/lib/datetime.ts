const TIME_ZONE = "Asia/Jakarta";

/** YYYY-MM-DD in the app's reference timezone (Asia/Jakarta). */
export function todayString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addDays(dateString: string, days: number): string {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export function isSameIsoWeek(a: string, b: string): boolean {
  const startOfWeek = (value: string) => {
    const date = new Date(`${value}T00:00:00Z`);
    const day = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() - day + 1);
    return date.toISOString().slice(0, 10);
  };
  return startOfWeek(a) === startOfWeek(b);
}

export function lastNDays(n: number, endDate: string = todayString()): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    days.push(addDays(endDate, -i));
  }
  return days;
}

export function formatShortDay(dateString: string): string {
  const date = new Date(`${dateString}T00:00:00Z`);
  return new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" }).format(date);
}

export function formatDateId(value: Date | string | null | undefined): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: TIME_ZONE,
  }).format(date);
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hours > 0) return `${hours}j ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${String(secs).padStart(2, "0")}d`;
  return `${secs}d`;
}
