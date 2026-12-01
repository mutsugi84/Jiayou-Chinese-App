"use client";

import { useEffect, useState } from "react";
import copy from "@/i18n/vi.json";

export function OfflineNotice() {
  const [offline, setOffline] = useState(false);
  const [cacheFailed, setCacheFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const update = () => {
      if (active) setOffline(!navigator.onLine);
    };
    async function prepareOfflineShell() {
      if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
      try {
        const registration = await navigator.serviceWorker.register("/sw.js");
        const ready = await navigator.serviceWorker.ready;
        const worker = ready.active ?? registration.active ?? navigator.serviceWorker.controller;
        if (!worker) throw new Error("Service worker is not active.");

        const result = await new Promise<string>((resolve) => {
          const channel = new MessageChannel();
          const timeout = window.setTimeout(() => resolve("unavailable"), 8000);
          channel.port1.onmessage = ({ data }: MessageEvent<string>) => {
            window.clearTimeout(timeout);
            channel.port1.close();
            resolve(data);
          };
          worker.postMessage("cache-shell", [channel.port2]);
        });
        if (active) setCacheFailed(result !== "ready");
      } catch (error) {
        console.error("Failed to prepare the offline app shell.", error);
        if (active) setCacheFailed(true);
      }
    }

    queueMicrotask(update);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    void prepareOfflineShell();
    return () => {
      active = false;
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline && !cacheFailed) return null;
  return (
    <aside className="offline-notice" role="status">
      {offline && (
        <>
          <p>{copy.states.offlineMessage}</p>
          <button type="button" className="secondary" onClick={() => window.location.reload()}>
            {copy.states.offlineRetry}
          </button>
        </>
      )}
      {cacheFailed && (
        <>
          <p>{copy.states.offlineCacheFailed}</p>
          <button type="button" className="secondary" onClick={() => window.location.reload()}>
            {copy.states.offlineRetry}
          </button>
        </>
      )}
    </aside>
  );
}
