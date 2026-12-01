import copy from "@/i18n/vi.json";

export default function Loading() {
  return (
    <section className="card page-state" role="status" aria-live="polite">
      <h1>{copy.states.loadingHeading}</h1>
      <p>{copy.states.loadingDescription}</p>
    </section>
  );
}
