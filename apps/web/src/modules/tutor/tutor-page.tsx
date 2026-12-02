"use client";

import { useState } from "react";
import { gradeTutorCheck, getTutorLesson } from "@jiayou/core/tutor";

export function TutorPage() {
  const lesson = getTutorLesson("greet");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("");
  if (!lesson) return <section className="card"><h1>Gia sư học</h1><p role="status">Chưa có nguồn bài học được liên kết.</p></section>;
  return (
    <section className="card">
      <p className="status-chip">Bản xem trước · Gia sư nguồn</p>
      <h1>{lesson.title}</h1>
      <p>{lesson.explanation}</p>
      <p><small>Nguồn nội bộ: {lesson.sourceId}</small></p>
      <h2>Câu hỏi kiểm lại</h2>
      <p>{lesson.checkQuestion}</p>
      <label>Câu trả lời
        <input value={answer} onChange={(event) => setAnswer(event.currentTarget.value)} />
      </label>
      <button type="button" className="primary" onClick={() => setStatus(
        gradeTutorCheck(answer, lesson.acceptedAnswers) === "matched"
          ? "Đúng. Bạn đã dùng cách chào cơ bản."
          : "Chưa khớp. Hãy thử trả lời bằng 你好.",
      )}>Kiểm tra</button>
      {status && <p role="status">{status}</p>}
      <h2>Khi AI tắt hoặc bận</h2>
      <p>Giữ bài giải thích trên, FAQ và câu kiểm lại này; không gọi nhà cung cấp AI.</p>
    </section>
  );
}
