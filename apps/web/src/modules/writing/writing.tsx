"use client";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { gradeStroke, type Point } from "./grade";

type Data = { strokes: string[]; medians: Point[][] };
export function Writing({ char }: { char: string }) {
  const [data, setData] = useState<Data>();
  const [status, setStatus] = useState("Đang tải nét…");
  const [done, setDone] = useState<Point[][]>([]);
  const [drawing, setDrawing] = useState<Point[]>([]);
  const points = useRef<Point[]>([]);
  const active = useRef<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/strokes?char=" + encodeURIComponent(char), { signal: controller.signal }).then(async (response) => {
      if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) throw Error();
      const next: Data = await response.json();
      if (!next.strokes?.length || !next.medians?.length) throw Error();
      setData(next);
      setStatus("Vẽ theo nét đang sáng.");
    }).catch(() => { if (!controller.signal.aborted) setStatus("Chưa có dữ liệu nét cho phiên này. Cậu vẫn có thể in chữ mẫu."); });
    return () => controller.abort();
  }, [char]);
  const step = done.length;
  function point(event: PointerEvent<SVGSVGElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width * 1024, 900 - (event.clientY - rect.top) / rect.height * 1024];
  }
  return <section className="card"><h1>Luyện viết <span lang="zh-Hans">{char}</span></h1>
    <p role="status">{status}</p>
    {data && <svg className="stroke-pad" viewBox="0 0 1024 1024" role="img" aria-label={"Ô vẽ chữ " + char}
      onPointerDown={(event) => {
        if (step >= data.medians.length || active.current !== null) return;
        active.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        points.current = [point(event)];
        setDrawing(points.current);
      }}
      onPointerMove={(event) => {
        if (active.current !== event.pointerId) return;
        if (points.current.length < 2048) points.current.push(point(event));
        setDrawing([...points.current]);
      }}
      onPointerCancel={() => { active.current = null; points.current = []; setDrawing([]); }}
      onPointerUp={(event) => {
        if (active.current !== event.pointerId) return;
        active.current = null;
        const candidate = [...points.current, point(event)];
        points.current = [];
        setDrawing([]);
        if (!gradeStroke(candidate, data.medians[step])) { setStatus("Thử lại nét " + (step + 1) + ", theo hướng của nét mẫu."); return; }
        setDone([...done, candidate]);
        setStatus(step + 1 === data.medians.length ? "Đã vẽ đủ nét." : "Đúng hướng. Tiếp tục nét " + (step + 2) + ".");
      }}>
      <g transform="translate(0 900) scale(1 -1)">
        {data.strokes.map((path, i) => <path key={i} d={path} fill={i === step ? "var(--muted)" : "var(--border)"}/>)}
        {[...done, drawing].map((line, i) => <polyline key={i} points={line.map((p) => p.join(",")).join(" ")} fill="none" stroke="var(--success)" strokeWidth="24" strokeLinecap="round"/>)}
      </g>
    </svg>}
    {data && <button onClick={() => { setDone([]); setStatus("Vẽ theo nét đang sáng."); }}>Làm lại</button>}
    <p><a href={"/thu-vien?chu=" + encodeURIComponent(char)}>Phiếu luyện viết</a></p>
  </section>;
}
