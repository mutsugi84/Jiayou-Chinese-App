import { useEffect, useState } from "react";

const empty: ReadonlySet<string> = new Set();
export function useStrokeChars() {
  const [chars, setChars] = useState(empty);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/strokes", { signal: controller.signal }).then(async (response) => {
      if (response.ok) {
        const { chars }: { chars: string[] } = await response.json();
        setChars(new Set(chars));
      }
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  return chars;
}
