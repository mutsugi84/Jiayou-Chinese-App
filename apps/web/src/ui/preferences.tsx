"use client";

import { useEffect, useState } from "react";
import copy from "@/i18n/vi.json";

type Theme = "light" | "dark";
type TextScale = 100 | 125 | 150;

function isTextScale(value: number): value is TextScale {
  return value === 100 || value === 125 || value === 150;
}

export function Preferences() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [scale, setScale] = useState<TextScale>(100);
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [reduced, setReduced] = useState(false);
  const [sound, setSound] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      let nextTheme: Theme = "dark";
      let nextScale: TextScale = 100;
      let invalidPreference = false;
      try {
        const reducedMotion = localStorage.getItem("jiayou-reduce-motion") === "1";
        document.documentElement.dataset.reduceMotion = String(reducedMotion);
        setReduced(reducedMotion);
        setSound(localStorage.getItem("jiayou-sound") === "1");
        const savedTheme = localStorage.getItem("jiayou-theme");
        const savedScale = localStorage.getItem("jiayou-text-scale");
        const savedLanguage = localStorage.getItem("jiayou-language");
        if (savedLanguage === "en") setLanguage("en");
        if (savedTheme === "light" || savedTheme === "dark") nextTheme = savedTheme;
        else if (savedTheme !== null) invalidPreference = true;
        if (savedScale !== null) {
          const parsedScale = Number(savedScale);
          if (isTextScale(parsedScale)) nextScale = parsedScale;
          else invalidPreference = true;
        }
      } catch {
        invalidPreference = true;
      }

      document.documentElement.dataset.theme = nextTheme;
      document.documentElement.dataset.textScale = String(nextScale);
      setTheme(nextTheme);
      setScale(nextScale);
      if (invalidPreference) setStatus(copy.preferences.readError);
    });
    return () => { active = false; };
  }, []);

  function persist(key: "jiayou-theme" | "jiayou-text-scale" | "jiayou-reduce-motion" | "jiayou-sound" | "jiayou-language", value: string) {
    try {
      localStorage.setItem(key, value);
      setStatus("");
    } catch {
      setStatus(copy.preferences.writeError);
    }
  }

  function changeTheme(value: string) {
    if (value !== "light" && value !== "dark") {
      setStatus(copy.preferences.readError);
      return;
    }
    const nextTheme: Theme = value;
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    persist("jiayou-theme", nextTheme);
  }

  function changeScale(value: string) {
    const parsedScale = Number(value);
    if (!isTextScale(parsedScale)) {
      setStatus(copy.preferences.readError);
      return;
    }
    setScale(parsedScale);
    document.documentElement.dataset.textScale = String(parsedScale);
    persist("jiayou-text-scale", String(parsedScale));
  }

  return (
    <details className="preferences">
      <summary>{copy.preferences.summary}</summary>
      <div className="preferences-content">
        <label>
          {copy.preferences.themeLabel}
          <select value={theme} onChange={(event) => changeTheme(event.currentTarget.value)}>
            <option value="light">{copy.preferences.light}</option>
            <option value="dark">{copy.preferences.dark}</option>
          </select>
        </label>
        <label>
          {copy.preferences.scaleLabel}
          <select value={scale} onChange={(event) => changeScale(event.currentTarget.value)}>
            <option value={100}>{copy.preferences.scale100}</option>
            <option value={125}>{copy.preferences.scale125}</option>
            <option value={150}>{copy.preferences.scale150}</option>
          </select>
        </label>
        <label>
          {copy.preferences.languageLabel}
          <select value={language} onChange={(event) => {
            const value = event.currentTarget.value === "en" ? "en" : "vi";
            setLanguage(value);
            document.documentElement.lang = value;
            persist("jiayou-language", value);
          }}>
            <option value="vi">{copy.preferences.vietnamese}</option>
            <option value="en">{copy.preferences.english}</option>
          </select>
        </label>
        <label className="inline-option"><input type="checkbox" checked={reduced} onChange={(event) => {
          const value = event.currentTarget.checked;
          setReduced(value);
          document.documentElement.dataset.reduceMotion = String(value);
          persist("jiayou-reduce-motion", value ? "1" : "0");
        }}/>Giảm chuyển động</label>
        <label className="inline-option"><input type="checkbox" checked={sound} onChange={(event) => {
          const value = event.currentTarget.checked;
          setSound(value);
          persist("jiayou-sound", value ? "1" : "0");
        }}/>Âm thanh</label>
        {status && <p role="status">{status}</p>}
      </div>
    </details>
  );
}
