import type { Metadata } from "next";
import { hsk79Outcomes } from "@/modules/phase7/hsk79.server";
export const metadata: Metadata = { title: "HSK 7–9 · Outcome" };
export default function Page() {
  return <section className="card"><p className="status-chip">Bản xem trước · Không phải đề thi chính thức</p><h1>HSK 7–9</h1>
    {hsk79Outcomes.map((outcome) => <article key={outcome.level}><h2>{outcome.level}</h2>{outcome.canDo.map((item) => <section key={item.id}><h3>{item.title}</h3><ul>{item.rubric.map((rule) => <li key={rule}>{rule}</li>)}</ul></section>)}</article>)}
  </section>;
}
