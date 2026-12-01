import copy from "@/i18n/vi.json";

export default function ProgressPage() {
  const text = copy.progress;

  return (
    <section className="card lesson-empty" aria-labelledby="progress-title">
      <p className="eyebrow">{text.sourceLabel}</p>
      <h1 id="progress-title">{text.heading}</h1>
      <p>{text.description}</p>
    </section>
  );
}
