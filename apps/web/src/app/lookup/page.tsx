import Link from "next/link";
import copy from "@/i18n/vi.json";

export default function LookupPage() {
  const text = copy.lookup;

  return (
    <section className="card lesson-empty" aria-labelledby="lookup-title">
      <p className="eyebrow">{text.sourceLabel}</p>
      <h1 id="lookup-title">{text.heading}</h1>
      <p>{text.description}</p>
      <Link className="home-action" href="/">{text.close}</Link>
    </section>
  );
}
