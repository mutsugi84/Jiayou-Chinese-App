"use client";

import { Button } from "@jiayou/ui/button";
import copy from "@/i18n/vi.json";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="card page-state" role="alert">
      <h1>{copy.states.errorHeading}</h1>
      <p>{copy.states.errorDescription}</p>
      <Button onClick={reset}>{copy.states.retry}</Button>
    </section>
  );
}
