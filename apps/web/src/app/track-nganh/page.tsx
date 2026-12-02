import type { Metadata } from "next";
import { tracks } from "@/modules/phase6/tracks.server";
export const metadata: Metadata = { title: "Track du học và công việc" };
export default function Page() {
  return <section className="card"><p className="status-chip">Bản xem trước</p><h1>Track du học và công việc</h1>
    {tracks.map((track) => <article key={track.id}><h2>{track.title}</h2><p>Thuật ngữ tự soạn: {track.terms.join(" · ")}</p><p>Bài tập: đặt 3 câu ngắn cho tình huống trong ngành.</p></article>)}
  </section>;
}
