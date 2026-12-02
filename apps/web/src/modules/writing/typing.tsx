"use client";
import { useState } from "react";
const prompts = [{ hanzi: "你", pinyin: "ni3", accented: "nǐ" }, { hanzi: "人", pinyin: "ren2", accented: "rén" }, { hanzi: "我", pinyin: "wo3", accented: "wǒ" }, { hanzi: "你好", pinyin: "ni3 hao3", accented: "nǐ hǎo" }];

export function Typing() {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState("");
  const item = prompts[step % prompts.length];
  return <section className="card"><h1>Luyện gõ pinyin</h1><p>Gõ dấu hoặc thêm số thanh sau mỗi âm tiết.</p>
    <p lang="zh-Hans" className="hanzi">{item.hanzi}</p>
    <form onSubmit={(event) => {
      event.preventDefault();
      const normalized = value.trim().normalize("NFC").toLowerCase().replace(/\s+/g, " ");
      setFeedback(normalized === item.pinyin || normalized === item.accented ? "Đúng rồi." : "Thử lại. Pinyin: " + item.accented);
    }}>
      <label>Pinyin <input value={value} onChange={(e) => setValue(e.target.value)} required/></label>
      <button>Kiểm tra</button>
    </form>
    <p role="status">{feedback}</p>
    <button type="button" disabled={!feedback} onClick={() => { setStep(step + 1); setValue(""); setFeedback(""); }}>Câu tiếp</button>
  </section>;
}
