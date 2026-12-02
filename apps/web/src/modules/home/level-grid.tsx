"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import copy from "@/i18n/vi.json";
import { catalog } from "../phase1/catalog";
import type { readCatalogProgress } from "../phase1/catalog-state";

const text = copy.today;
const groups = [
  { key: "pinyin", track: "pinyin" },
  { key: "hsk1", track: "hsk1" },
] as const;

// Trạng thái hoạt động lấy từ dữ liệu thật của catalog: mục nào chưa có thì ghi "Chưa có".
function activityStatus(track: string) {
  const lessons = catalog.lessons.filter((lesson) => lesson.track === track);
  return {
    vocab: lessons.some((lesson) => lesson.introduces.length > 0),
    listen: lessons.some((lesson) => lesson.audio.status !== "missing"),
    read: false,
    practice: lessons.some((lesson) => lesson.questions.length > 0),
  };
}

export function LevelGrid() {
  const [progress, setProgress] = useState<Awaited<ReturnType<typeof readCatalogProgress>>>();
  useEffect(() => {
    let active = true;
    void import("../phase1/catalog-state").then(({ readCatalogProgress }) => readCatalogProgress())
      .then((value) => { if (active) setProgress(value); }).catch(() => {});
    return () => { active = false; };
  }, []);
  return <section className="level-section landing-levels" aria-labelledby="level-heading">
    <p className="landing-section-kicker">Lộ trình hiện có</p>
    <h2 id="level-heading">{text.gridHeading}</h2>
    <p className="home-source">{text.gridNote}</p>
    <ul className="level-grid">{groups.map(({ key, track }) => {
      const lessons = catalog.lessons.filter((lesson) => lesson.track === track);
      const done = lessons.filter(({ id }) => progress?.completed.includes(id)).length;
      const status = activityStatus(track);
      const info = text.groups[key];
      return <li key={key} className="level-card" data-group={key}>
        <h3>{info.title}</h3>
        <p>{info.note}</p>
        <p className="level-progress">{progress
          ? text.doneLessons.replace("{done}", String(done)).replace("{total}", String(lessons.length))
          : text.totalLessons.replace("{total}", String(lessons.length))}</p>
        <ul className="activity-chips" aria-label={text.activityHeading}>
          {(Object.keys(text.activities) as Array<keyof typeof text.activities>).map((activity) =>
            <li key={activity} data-ready={status[activity]}>
              <span>{text.activities[activity]}</span>
              <small>{status[activity] ? text.activityReady : text.activityNone}</small>
            </li>)}
        </ul>
        <div className="landing-preview-grid" aria-label="Các cấp bản xem trước">
          {text.previewLevels.map((card) => (
            <Link prefetch={false} href={card.href} className="preview-level-card" key={card.level}>
              <span>{card.level}</span><strong>{card.status}</strong><small>{card.description}</small>
            </Link>
          ))}
        </div>
        <Link prefetch={false} className="level-open" href="/lesson?map=1">{text.open}</Link>
      </li>;
    })}</ul>
  </section>;
}
