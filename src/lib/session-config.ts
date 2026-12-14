/**
 * Session lifetime configuration shared by the server and the idle guard.
 *
 * Values are read from the environment so deployments can tune them without a
 * rebuild, but the defaults are safe for this app (a full TOEFL test can run
 * for well over an hour).
 */

function readPositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

/** Auto logout after this many seconds without user activity. */
export const SESSION_IDLE_SECONDS = readPositiveInt(process.env.SESSION_IDLE_MINUTES, 60) * 60;

/** How long before the idle deadline the warning modal is shown. */
export const SESSION_WARNING_SECONDS = readPositiveInt(process.env.SESSION_WARNING_SECONDS, 60);

/** Hard cap for a session, regardless of activity. */
export const SESSION_ABSOLUTE_SECONDS = readPositiveInt(process.env.SESSION_ABSOLUTE_DAYS, 30) * 24 * 60 * 60;

/** Minimum gap between `last_seen_at` writes to avoid a DB write per request. */
export const SESSION_TOUCH_SECONDS = 60;

/** Maximum concurrent active sessions per user (oldest are revoked). */
export const SESSION_MAX_PER_USER = readPositiveInt(process.env.SESSION_MAX_PER_USER, 5);

export type SessionInvalidReason = "invalid" | "expired" | "idle" | "revoked";
export type SessionRevokeReason =
  | "logout"
  | "logout_all"
  | "idle"
  | "expired"
  | "password_change"
  | "admin_reset"
  | "deactivated"
  | "superseded";
