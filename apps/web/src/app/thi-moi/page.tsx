import type { Metadata } from "next";
import Link from "next/link";
import copy from "@/i18n/vi.json";

export const metadata: Metadata = { title: copy.launch.title };

export default function Page() {
  const text = copy.launch;
  return (
    <section className="card">
      <p className="status-chip">{text.label}</p>
      <h1>{text.title}</h1>
      <h2>{text.cohorts}</h2>
      <ul>
        <li>{text.cohortA}</li>
        <li>{text.cohortB}</li>
      </ul>
      <p><strong>{text.simulatedUsers}</strong></p>
      <p role="status">{text.realUsers}</p>
      <p>{text.status}</p>
      <nav aria-label={text.title}>
        <Link prefetch={false} href="/thi">{text.runbook}</Link>
        <a href="/api/account/export">{text.export}</a>
        <Link prefetch={false} href="/tai-khoan">{text.delete}</Link>
      </nav>
    </section>
  );
}
