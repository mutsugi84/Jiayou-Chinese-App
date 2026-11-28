"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@jiayou/ui/button";
import { cupStrokes } from "@jiayou/lang-zh/lesson";

export function CharacterPractice() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const origin = useRef<[number, number] | null>(null);
  const trail = useRef<[number, number][]>([]);
  const [stroke, setStroke] = useState(0);
  const [message, setMessage] = useState("");
  const [recognized, setRecognized] = useState("");

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, 240, 240);
    cupStrokes.forEach(([x, y, endX, endY], index) => {
      context.beginPath();
      context.moveTo(x * 240, y * 240);
      context.lineTo(endX * 240, endY * 240);
      context.lineWidth = index < stroke ? 7 : 5;
      context.strokeStyle = index < stroke ? "#087b66" : index === stroke ? "#be501c" : "#87958e";
      context.lineCap = "round";
      context.stroke();
      if (index === stroke) {
        context.beginPath();
        context.arc(x * 240, y * 240, 6, 0, Math.PI * 2);
        context.fillStyle = "#be501c";
        context.fill();
      }
    });
  }, [stroke]);

  function point(event: PointerEvent<HTMLCanvasElement>): [number, number] {
    const bounds = event.currentTarget.getBoundingClientRect();
    return [(event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height];
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    const start = origin.current;
    origin.current = null;
    const target = cupStrokes[stroke];
    if (!start || !target) return;
    const end = point(event);
    const [x, y, endX, endY] = target;
    const length = Math.hypot(endX - x, endY - y);
    const deviation = trail.current.some(([px, py]) =>
      Math.abs((px - x) * (endY - y) - (py - y) * (endX - x)) / length > .13,
    );
    if (!deviation && Math.hypot(start[0] - x, start[1] - y) < .11 &&
        Math.hypot(end[0] - endX, end[1] - endY) < .11) {
      setStroke(stroke + 1);
      setMessage(stroke + 1 === cupStrokes.length ? "Bạn đã thử đủ tám nét theo mẫu." : "Được rồi. Hãy thử nét tiếp theo.");
    } else {
      setMessage("Kéo theo nét cam, từ chấm tròn đến đầu còn lại.");
    }
  }

  return <div className="card">
    <h2>Viết chữ <span lang="zh-Hans">杯</span></h2>
    <p><span lang="zh-Latn-pinyin">bēi</span> · cốc. Kéo từ chấm tròn theo nét cam.</p>
    <canvas ref={canvas} width={240} height={240} className="stroke-pad"
      aria-label="Ô tập viết chữ 杯, dùng chuột, bút hoặc cảm ứng"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        origin.current = point(event);
        trail.current = [];
      }}
      onPointerMove={(event) => { if (origin.current) trail.current.push(point(event)); }}
      onPointerCancel={() => { origin.current = null; }}
      onPointerUp={finish} />
    <p role="status">{stroke}/8 nét. {message}</p>
    <div className="lesson-actions">
      <Button onClick={() => { setStroke(0); setMessage(""); }}>Viết lại</Button>
    </div>
    <details>
      <summary>Luyện nhận diện bằng bàn phím</summary>
      <fieldset>
        <legend>Chữ nào có nghĩa là cốc?</legend>
        <div className="lesson-actions">
          {["碗", "杯", "茶"].map((text) => <Button key={text} onClick={() => setRecognized(text)}>
            <span lang="zh-Hans">{text}</span>
          </Button>)}
        </div>
      </fieldset>
      {recognized && <p role="status">{recognized === "杯" ? "Đúng. 杯 là cốc." : "Thử lại. Tìm chữ đọc là bēi."}</p>}
    </details>
  </div>;
}

export function Recording() {
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const active = useRef(true);
  const [state, setState] = useState<"idle" | "requesting" | "recording">("idle");
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      window.clearTimeout(timer.current);
      const current = recorder.current;
      if (current?.state === "recording") current.stop();
      current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function record() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage("Trình duyệt chưa hỗ trợ ghi âm. Bạn có thể dùng kịch bản bên dưới.");
      return;
    }
    setState("requesting");
    setMessage("");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const mimeType = ["audio/webm;codecs=opus", "audio/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
      const current = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      recorder.current = current;
      current.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      current.onstop = () => {
        window.clearTimeout(timer.current);
        current.stream.getTracks().forEach((track) => track.stop());
        if (!active.current) return;
        if (chunks.length) setUrl(URL.createObjectURL(new Blob(chunks, { type: current.mimeType })));
        else setMessage("Chưa có dữ liệu âm thanh. Hãy thử lại hoặc dùng kịch bản.");
        setState("idle");
      };
      current.onerror = () => {
        if (active.current) setMessage("Ghi âm gặp lỗi. Bạn có thể dùng kịch bản.");
      };
      current.start();
      setState("recording");
      timer.current = window.setTimeout(() => {
        if (current.state === "recording") current.stop();
      }, 30_000);
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (!active.current) return;
      setState("idle");
      setMessage("Chưa mở được micro. Bạn vẫn có thể dùng kịch bản.");
    }
  }

  return <div>
    <p>Ghi tối đa 30 giây để tự nghe lại. Bản ghi chỉ có trong màn này.</p>
    <Button disabled={state === "requesting"} onClick={() => {
      if (state === "recording") recorder.current?.stop();
      else void record();
    }}>{state === "recording" ? "Dừng ghi âm" : state === "requesting" ? "Đang chờ quyền micro…" : "Ghi âm"}</Button>
    {(message || state === "recording") && <p role="status">{message || "Đang ghi âm…"}</p>}
    {url && <div className="lesson-actions">
      <audio src={url} controls aria-label="Nghe lại bản ghi của bạn" />
      <Button onClick={() => setUrl("")}>Xóa bản ghi</Button>
    </div>}
  </div>;
}
