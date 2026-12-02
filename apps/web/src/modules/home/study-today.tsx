"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import copy from "@/i18n/vi.json";
import { LevelChip, StreakBadge, XpBadge } from "@jiayou/ui/experience";
import type { readCatalogProgress } from "../phase1/catalog-state";

export function StudyToday() {
  const [progress, setProgress] = useState<Awaited<ReturnType<typeof readCatalogProgress>>>();
  useEffect(() => {
    let active = true;
    void import("../phase1/catalog-state").then(({ readCatalogProgress }) => readCatalogProgress()).then((value) => {
      if (active && value.scope !== "guest") setProgress(value);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  if (!progress) return null;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
  const activeDays = new Set(progress.days);
  const dates = Array.from({ length: 90 }, (_, index) => today - 89 + index);
  const dateLabel = new Intl.DateTimeFormat("vi", { dateStyle: "medium", timeZone: "UTC" });
  return <section className="study-today" aria-label="Việc học hôm nay">
    <div className="study-badges">
      <XpBadge value={progress.xp}/>
      <LevelChip level={progress.completed.length >= 6 ? "HSK 1" : "Pinyin"}/>
      {progress.streak > 0 && <StreakBadge days={progress.streak}/>}
    </div>
    <p>{progress.dueIds.length ? "Việc hôm nay: ôn thẻ đến hạn." : "Việc hôm nay: học một bài khi cậu sẵn sàng."}</p>
    {progress.dueIds.length > 0 && <Link prefetch={false} className="home-action quick-review" href="/review">
      <strong>{copy.today.quickReview.replace("{n}", String(Math.min(5, progress.dueIds.length)))}</strong>
      <span>{copy.today.quickReviewHint}</span>
    </Link>}
    <p><Link prefetch={false} href="/on-tap?quick=1">Ôn nhanh từ trong bộ thẻ</Link></p>
    <details><summary>Lịch học 90 ngày</summary>
      <p>{dates.filter((day) => activeDays.has(day)).length} ngày có lượt học đã ghi.</p>
      <ul className="activity-calendar">{dates.map((day) => {
        const studied = activeDays.has(day);
        return <li key={day} data-studied={studied} title={dateLabel.format(day * 86_400_000) + (studied ? " · Có lượt học" : "")}>
          <span className="activity-marker">{studied ? "✓" : "·"}</span>
        </li>;
      })}</ul>
      <small>Nguồn: lượt trả lời và ôn đã ghi trong lộ trình.</small>
    </details>
    <small>Tính từ lượt học của cậu trên Jiayou. Nghỉ một ngày vẫn giữ chuỗi.</small>
  </section>;
}
