"use client";

import { useEffect, useState } from "react";
import copy from "@/i18n/vi.json";
import { chooseGreetingVariant } from "./greeting";

export function HomeGreeting({ headingId, displayName }: { headingId: string; displayName?: string | null }) {
  const [greeting, setGreeting] = useState(copy.home.greetings.day);
  const [status, setStatus] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      let returning = false;
      let storageError = false;
      try {
        returning = sessionStorage.getItem("jiayou-home-visited") === "1";
        sessionStorage.setItem("jiayou-home-visited", "1");
      } catch {
        storageError = true;
      }

      const variant = chooseGreetingVariant(new Date().getHours(), returning);
      setGreeting(copy.home.greetings[variant]);
      if (storageError) setStatus(copy.home.greetings.storageError);
    });
  }, []);

  return (
    <div>
      <h1 id={headingId}>{displayName ? copy.home.namedGreeting.replace("{name}", () => displayName) : greeting}</h1>
      {status && <p role="status">{status}</p>}
    </div>
  );
}
