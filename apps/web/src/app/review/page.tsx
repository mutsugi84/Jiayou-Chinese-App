import Link from "next/link";
import copy from "@/i18n/vi.json";

export default function ReviewPage() {
  const text = copy.review;

  return (
    <section className="card lesson-empty" aria-labelledby="review-title">
      <p className="eyebrow">{text.sourceLabel}</p>
      <h1 id="review-title">{text.heading}</h1>
      <p>{text.description}</p>
      <Link className="home-action" href="/">{text.close}</Link>
    </section>
  );
}
