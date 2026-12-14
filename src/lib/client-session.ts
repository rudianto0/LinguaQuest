"use client";

const CHANNEL_NAME = "lq-auth";

const TAB_ID = (() => {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random()}`;
  }
})();

export type LogoutReason = "logout" | "idle";

export function broadcastLogout(reason: LogoutReason): void {
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ type: "logout", reason, source: TAB_ID });
    channel.close();
  } catch {
    // BroadcastChannel is unavailable (older browsers) — the redirect still works.
  }
}

export async function requestLogout(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    broadcastLogout("logout");
  }
}

/** Lets other tabs react immediately when one tab logs out or idles out. */
export function subscribeToLogout(handler: (reason: LogoutReason) => void): () => void {
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; reason?: LogoutReason; source?: string } | null;
      if (data?.source === TAB_ID) return;
      if (data?.type === "logout") handler(data.reason === "idle" ? "idle" : "logout");
    };
    return () => channel.close();
  } catch {
    return () => {};
  }
}
