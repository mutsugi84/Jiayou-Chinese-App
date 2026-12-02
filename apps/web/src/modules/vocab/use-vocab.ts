"use client";

import { useCallback, useEffect, useState } from "react";
import type { VocabAction } from "./events";
import { readVocab, saveVocabAction, saveVocabActions, vocabChanged, type VocabState } from "./store";

/** Trạng thái từ vựng của người học (khách hoặc đã đăng nhập), tự cập nhật khi có thay đổi ở bất kỳ nơi nào. */
export function useVocab() {
  const [state, setState] = useState<VocabState>();
  const [error, setError] = useState(false);

  const reload = useCallback(async (scope?: string) => {
    try {
      setState(await readVocab(scope));
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = () => { void readVocab(state?.scope).then((value) => { if (active) { setState(value); setError(false); } }).catch(() => { if (active) setError(true); }); };
    queueMicrotask(load);
    window.addEventListener(vocabChanged, load);
    window.addEventListener("online", load);
    return () => { active = false; window.removeEventListener(vocabChanged, load); window.removeEventListener("online", load); };
    // `state?.scope` chỉ dùng để tránh dò lại phạm vi; không cần đăng ký lại khi nó đổi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const act = useCallback(async (action: VocabAction): Promise<VocabState | undefined> => {
    if (!state) return undefined;
    try {
      const next = await saveVocabAction(state.scope, action);
      setState(next);
      setError(false);
      return next;
    } catch {
      setError(true);
      return undefined;
    }
  }, [state]);

  const actMany = useCallback(async (actions: readonly VocabAction[]): Promise<VocabState | undefined> => {
    if (!state) return undefined;
    try {
      const next = await saveVocabActions(state.scope, actions);
      setState(next);
      setError(false);
      return next;
    } catch {
      setError(true);
      return undefined;
    }
  }, [state]);

  return { state, error, act, actMany, reload };
}
