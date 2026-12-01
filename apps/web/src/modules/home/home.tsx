import Link from "next/link";
import copy from "@/i18n/vi.json";
import { HomeGreeting } from "./home-greeting";

export function Home() {
  const text = copy.home;

  return (
    <section className="home" aria-labelledby="home-title">
      <p className="eyebrow">{text.eyebrow}</p>
      <HomeGreeting headingId="home-title" />
      <p>{text.description}</p>
      <nav className="home-actions" aria-label={text.eyebrow}>
        <Link className="home-action home-action-primary" href="/lesson">
          <strong>{text.continueLabel}</strong>
          <span>{text.continueDescription}</span>
        </Link>
        <Link className="home-action" href="/review">
          <strong>{text.reviewLabel}</strong>
          <span>{text.reviewDescription}</span>
        </Link>
      </nav>
      <p role="status">{text.emptyMessage}</p>
      <p className="home-source">{text.sourceLabel}</p>
    </section>
  );
}
