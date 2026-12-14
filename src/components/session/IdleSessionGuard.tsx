"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, LogOut, ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { broadcastLogout, subscribeToLogout } from "@/lib/client-session";

const ACTIVITY_KEY = "lq:last-activity";
const ACTIVITY_WRITE_THROTTLE_MS = 5_000;
const HEARTBEAT_MS = 5 * 60 * 1_000;
const TICK_MS = 1_000;

function readLastActivity(): number {
  try {
    const stored = Number(localStorage.getItem(ACTIVITY_KEY));
    return Number.isFinite(stored) && stored > 0 ? stored : Date.now();
  } catch {
    return Date.now();
  }
}

/**
 * Client-side idle guard. The server also enforces the same deadline, so this
 * component exists to warn the user and to log out promptly in the active tab.
 */
export function IdleSessionGuard({ idleMs, warningMs }: { idleMs: number; warningMs: number }) {
  const [remainingMs, setRemainingMs] = useState(idleMs);
  const [warningOpen, setWarningOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const lastWriteRef = useRef(0);
  const loggingOutRef = useRef(false);
  const idleRef = useRef(idleMs);
  idleRef.current = idleMs;

  const writeActivity = useCallback((force = false) => {
    const now = Date.now();
    if (!force && now - lastWriteRef.current < ACTIVITY_WRITE_THROTTLE_MS) return;
    lastWriteRef.current = now;
    try {
      localStorage.setItem(ACTIVITY_KEY, String(now));
    } catch {
      // Storage may be blocked (private mode); the in-memory timer still works.
    }
  }, []);

  const touchServer = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/session", { method: "POST" });
      return response.ok;
    } catch {
      return true;
    }
  }, []);

  const logout = useCallback(
    async (reason: "idle" | "logout") => {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      setLeaving(true);
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } catch {
        // Still redirect; the server-side cookie is short-lived anyway.
      }
      broadcastLogout(reason);
      window.location.href = `/login?reason=${reason}`;
    },
    [],
  );

  const staySignedIn = useCallback(() => {
    writeActivity(true);
    setWarningOpen(false);
    setRemainingMs(idleRef.current);
    void touchServer();
  }, [touchServer, writeActivity]);

  useEffect(() => {
    writeActivity(true);

    const onActivity = () => writeActivity();
    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "scroll", "touchstart"];
    for (const event of events) window.addEventListener(event, onActivity, { passive: true });

    const onVisibility = () => {
      if (document.visibilityState === "visible") writeActivity(true);
    };
    document.addEventListener("visibilitychange", onVisibility);

    const unsubscribe = subscribeToLogout((reason) => {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      setLeaving(true);
      window.location.href = `/login?reason=${reason}`;
    });

    return () => {
      for (const event of events) window.removeEventListener(event, onActivity);
      document.removeEventListener("visibilitychange", onVisibility);
      unsubscribe();
    };
  }, [writeActivity]);

  useEffect(() => {
    const tick = () => {
      if (loggingOutRef.current) return;
      const idle = Date.now() - readLastActivity();
      const remaining = Math.max(0, idleRef.current - idle);
      setRemainingMs(remaining);

      if (idle >= idleRef.current) {
        void logout("idle");
        return;
      }
      setWarningOpen(remaining <= warningMs);
    };

    const timer = window.setInterval(tick, TICK_MS);
    tick();
    return () => window.clearInterval(timer);
  }, [logout, warningMs]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible" || loggingOutRef.current) return;
      const idle = Date.now() - readLastActivity();
      if (idle >= idleRef.current) {
        void logout("idle");
        return;
      }
      void touchServer().then((ok) => {
        if (!ok) void logout("idle");
      });
    }, HEARTBEAT_MS);
    return () => window.clearInterval(timer);
  }, [logout, touchServer]);

  const secondsLeft = Math.max(0, Math.ceil(remainingMs / 1000));

  return (
    <Modal
      open={warningOpen || leaving}
      dismissible={false}
      title={
        <span className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-gold-shadow" />
          Sesi hampir berakhir
        </span>
      }
    >
      {leaving ? (
        <div className="flex items-center gap-2 text-sm font-semibold text-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> Mengakhiri sesi...
        </div>
      ) : (
        <>
          <p className="text-sm font-semibold text-muted">
            Kamu tidak melakukan aktivitas. Sesi akan berakhir otomatis dalam{" "}
            <strong className="text-ink">{secondsLeft} detik</strong>.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={staySignedIn} className="btn-3d btn-brand flex-1 text-sm">
              Tetap masuk
            </button>
            <button
              type="button"
              onClick={() => void logout("logout")}
              className="btn-3d btn-white flex-1 text-sm"
            >
              <LogOut className="h-4 w-4" /> Keluar sekarang
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
