import type { Metadata } from "next";
import Link from "next/link";
import copy from "@/i18n/vi.json";
import { catalog } from "@/modules/phase1/catalog";

const text = copy.sources;

export const metadata: Metadata = { title: text.title };

export default function SourcesPage() {
  const experimental = catalog.lessons.filter(({ status }) => status === "auto-checked").length;
  const noAudio = catalog.lessons.filter(({ audio }) => audio.status === "missing").length;
  return <article className="card sources-page">
    <h1>{text.title}</h1>
    <p>{text.intro}</p>
    <h2>{text.statusHeading}</h2>
    <p>{text.statusLine.replace("{n}", String(experimental))}</p>
    <p>{text.audioLine.replace("{n}", String(noAudio))}</p>
    <ul>{text.statusNotes.map((note) => <li key={note}>{note}</li>)}</ul>
    <h2>{text.listHeading}</h2>
    <dl>{catalog.sources.map((source) => <div key={source.id} className="source-item">
      <dt>{text.citation}</dt><dd>{source.citation}</dd>
      <dt>{text.license}</dt><dd>{source.license}</dd>
    </div>)}</dl>
    <h2>Dữ liệu thứ tự nét</h2>
    <p>Make Me a Hanzi và Arphic Technology. Jiayou chọn chữ và đóng gói lại dữ liệu theo Arphic Public License.</p>
    <ul><li><a href="/downloads/jiayou-strokes.zip" download>Tải dữ liệu nét và giấy phép</a></li>
    <li><a href="/api/strokes?char=license">Đọc giấy phép Arphic nguyên văn</a></li></ul>
    <h2>{text.ownContentHeading}</h2>
    <ul>{text.ownContent.map((line) => <li key={line}>{line}</li>)}</ul>
    <h2>{text.reportHeading}</h2>
    <p>{text.reportText}</p>
    <Link prefetch={false} href="/">{text.back}</Link>
  </article>;
}
