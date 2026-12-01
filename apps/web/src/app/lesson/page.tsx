import Link from "next/link";
import copy from "@/i18n/vi.json";

export default function LessonPage() {
  const text = copy.lesson;

  return (
    <section className="card lesson-empty" aria-labelledby="lesson-title">
      <p className="eyebrow">{text.sourceLabel}</p>
      <h1 id="lesson-title">{text.heading}</h1>
      <p>{text.description}</p>
      <Link className="home-action" href="/">{text.close}</Link>
    </section>
  );
}
