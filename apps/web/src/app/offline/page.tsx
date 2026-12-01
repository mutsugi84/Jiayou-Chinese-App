"use client";

import Link from "next/link";
import { Button } from "@jiayou/ui/button";
import copy from "@/i18n/vi.json";

export default function OfflinePage() {
  return (
    <section className="card page-state" role="status">
      <h1>{copy.states.offlinePageHeading}</h1>
      <p>{copy.states.offlinePageDescription}</p>
      <Button onClick={() => window.location.reload()}>{copy.states.offlineRetry}</Button>
      <p><Link prefetch={false} href="/">{copy.states.offlineHome}</Link></p>
    </section>
  );
}
