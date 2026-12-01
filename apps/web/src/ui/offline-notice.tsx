"use client";

import { useEffect, useState } from "react";
import copy from "@/i18n/vi.json";

export function OfflineNotice() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let active = true;
    const update = () => {
      if (active) setOffline(!navigator.onLine);
    };
    queueMicrotask(update);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      active = false;
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <aside className="offline-notice" role="status">
      <p>{copy.states.offlineMessage}</p>
      <button type="button" className="secondary" onClick={() => window.location.reload()}>
        {copy.states.offlineRetry}
      </button>
    </aside>
  );
}
