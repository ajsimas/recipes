"use client";

import { useEffect } from "react";

/** Keeps the screen on while a recipe is open. */
export function KeepAwake() {
  useEffect(() => {
    if (!("wakeLock" in navigator)) return;

    let lock: WakeLockSentinel | undefined;
    let asking = false;
    let closed = false;

    async function keepAwake() {
      const held = lock && !lock.released;
      if (closed || asking || held || document.hidden) return;
      asking = true;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (closed) lock.release();
      } catch {
        // Not allowed right now, for example in low power mode. The next tap
        // asks again.
      }
      asking = false;
    }

    // The lock ends when the page is hidden, and some browsers only allow it
    // after a tap.
    keepAwake();
    document.addEventListener("visibilitychange", keepAwake);
    document.addEventListener("click", keepAwake);
    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", keepAwake);
      document.removeEventListener("click", keepAwake);
      lock?.release();
    };
  }, []);

  return null;
}
