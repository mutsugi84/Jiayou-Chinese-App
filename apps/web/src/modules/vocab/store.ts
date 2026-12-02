import { defaultKinds, cardKinds, type CardKind } from "@jiayou/core/vocab-review";
import type { StudyEvent } from "@jiayou/content-schema/study";
import { changePhase1, readPhase1 } from "@/platform/study-store";
import { decodeVocabEvent, vocabEvent, type VocabAction } from "./events";
import { replayVocab, type VocabProgress } from "./replay";
import { customIdPattern, type CustomSense } from "./types";

type EventLog = { events: StudyEvent[]; acknowledged: string[] };
type CustomLog = { cards: CustomSense[]; removed: string[]; synced: string[] };
export type VocabPrefs = { newLimit: number; reviewLimit: number; kinds: CardKind[] };
export type VocabState = { scope: string; progress: VocabProgress; custom: CustomSense[]; prefs: VocabPrefs };

export const defaultPrefs: VocabPrefs = { newLimit: 10, reviewLimit: 100, kinds: [...defaultKinds] };
const emptyLog: EventLog = { events: [], acknowledged: [] };
const emptyCustom: CustomLog = { cards: [], removed: [], synced: [] };
const eventsKey = (scope: string) => "vocab-events:1:" + scope;
const customKey = (scope: string) => "vocab-custom:1:" + scope;
const claimKey = "vocab-events:1:guest-claim";
const prefsKey = "vocab-prefs:1";
export const vocabChanged = "jiayou:vocab";

function notify() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(vocabChanged));
}

const clamp = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;

export async function readPrefs(): Promise<VocabPrefs> {
  const stored = await readPhase1<Partial<VocabPrefs>>(prefsKey).catch(() => undefined);
  const kinds = Array.isArray(stored?.kinds)
    ? stored.kinds.filter((kind): kind is CardKind => (cardKinds as readonly string[]).includes(kind))
    : defaultPrefs.kinds;
  return {
    newLimit: clamp(stored?.newLimit, 0, 50, defaultPrefs.newLimit),
    reviewLimit: clamp(stored?.reviewLimit, 10, 500, defaultPrefs.reviewLimit),
    kinds: kinds.length ? kinds : defaultPrefs.kinds,
  };
}

export async function savePrefs(prefs: VocabPrefs) {
  await changePhase1<VocabPrefs>(prefsKey, () => prefs);
  notify();
}

async function readLog(scope: string) {
  return await readPhase1<EventLog>(eventsKey(scope)) ?? emptyLog;
}

async function mergeEvents(scope: string, events: readonly StudyEvent[], acknowledged: readonly string[] = []) {
  await changePhase1<EventLog>(eventsKey(scope), (previous = emptyLog) => ({
    events: [...new Map([...previous.events, ...events].map((event) => [event.id, event])).values()],
    acknowledged: [...new Set([...previous.acknowledged, ...acknowledged])],
  }));
}

async function readCustomLog(scope: string) {
  return await readPhase1<CustomLog>(customKey(scope)) ?? emptyCustom;
}

const flushing = new Map<string, Promise<void>>();
/** Gửi sự kiện và thẻ tự thêm chưa đồng bộ. Mất mạng thì giữ lại cục bộ, lần sau thử lại. */
export function flushVocab(scope: string): Promise<void> {
  if (scope === "guest") return Promise.resolve();
  const existing = flushing.get(scope);
  if (existing) return existing;
  const task = (async () => {
    try {
      for (;;) {
        const { events, acknowledged } = await readLog(scope);
        const sent = new Set(acknowledged);
        const queue = events.filter(({ id }) => !sent.has(id)).slice(0, 50);
        if (!queue.length) break;
        const reply = await fetch("/api/study", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ scope, events: queue }), signal: AbortSignal.timeout(4000),
        });
        if (!reply.ok) return;
        const result: { accepted?: unknown } = await reply.json();
        const wanted = new Set(queue.map(({ id }) => id));
        const accepted = Array.isArray(result.accepted) ? result.accepted.filter((id): id is string => typeof id === "string" && wanted.has(id)) : [];
        await mergeEvents(scope, [], accepted);
        if (accepted.length < queue.length) return;
      }
      const custom = await readCustomLog(scope);
      const pending = custom.cards.filter(({ id }) => !custom.synced.includes(id)).slice(0, 50);
      const removed = custom.removed.slice(0, 50);
      if (pending.length || removed.length) {
        const reply = await fetch("/api/vocab/custom", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ scope, cards: pending, removed }), signal: AbortSignal.timeout(4000),
        });
        if (reply.ok) {
          await changePhase1<CustomLog>(customKey(scope), (current = emptyCustom) => ({
            cards: current.cards,
            removed: current.removed.filter((id) => !removed.includes(id)),
            synced: [...new Set([...current.synced, ...pending.map(({ id }) => id)])],
          }));
        }
      }
    } catch {
      // Giữ nguyên dữ liệu cục bộ cho lần thử sau.
    }
  })();
  flushing.set(scope, task);
  void task.finally(() => flushing.delete(scope));
  return task;
}

async function validServerEvents(events: unknown[]) {
  const { studyEventSchema } = await import("@jiayou/content-schema/study");
  return events.flatMap((event) => {
    const parsed = studyEventSchema.safeParse(event);
    return parsed.success && decodeVocabEvent(parsed.data) ? [parsed.data] : [];
  });
}

async function mergeServerCustom(scope: string) {
  const response = await fetch("/api/vocab/custom", { cache: "no-store", signal: AbortSignal.timeout(2500) }).catch(() => null);
  if (!response?.ok) return;
  const value: { cards?: unknown } | null = await response.json().catch(() => null);
  if (!value) return;
  const cards = (Array.isArray(value.cards) ? value.cards : []).filter((card): card is CustomSense =>
    typeof card === "object" && card !== null && customIdPattern.test(String((card as CustomSense).id)));
  await changePhase1<CustomLog>(customKey(scope), (current = emptyCustom) => ({
    cards: [...new Map([...current.cards, ...cards].map((card) => [card.id, card])).values()],
    removed: current.removed,
    synced: [...new Set([...current.synced, ...cards.map(({ id }) => id)])],
  }));
}

async function discoverScope() {
  const response = await fetch("/api/study?vocab=1", { cache: "no-store", signal: AbortSignal.timeout(2500) }).catch(() => null);
  if (!response?.ok) return "guest";
  const value: { scope?: unknown; events?: unknown } | null = await response.json().catch(() => null);
  if (!value) return "guest";
  if (typeof value.scope !== "string" || !/^[a-f\d-]{36}$/i.test(value.scope)) return "guest";
  const scope = value.scope;
  const server = Array.isArray(value.events) && value.events.length ? await validServerEvents(value.events) : [];
  await mergeEvents(scope, server, server.map(({ id }) => id));
  const guest = await readLog("guest");
  const guestCustom = await readCustomLog("guest");
  if (guest.events.length || guestCustom.cards.length) {
    // Một trình duyệt chỉ nhập dữ liệu khách vào MỘT tài khoản (giống tiến độ bài học).
    await changePhase1<string>(claimKey, (current) => current ?? scope);
    if (await readPhase1<string>(claimKey) === scope) {
      await mergeEvents(scope, guest.events);
      await changePhase1<CustomLog>(customKey(scope), (current = emptyCustom) => ({
        ...current, cards: [...new Map([...current.cards, ...guestCustom.cards].map((card) => [card.id, card])).values()],
      }));
    }
  }
  await mergeServerCustom(scope);
  void flushVocab(scope);
  return scope;
}

export async function readVocab(scope?: string): Promise<VocabState> {
  const current = scope ?? await discoverScope();
  const [{ events }, custom, prefs] = await Promise.all([readLog(current), readCustomLog(current), readPrefs()]);
  const progress = replayVocab(events, new Date().getTimezoneOffset());
  return { scope: current, progress, custom: custom.cards, prefs };
}

export async function saveVocabAction(scope: string, action: VocabAction, now: Date = new Date()) {
  await mergeEvents(scope, [vocabEvent(action, now)]);
  notify();
  void flushVocab(scope);
  return readVocab(scope);
}

/** Ghi nhiều hành động một lượt (thêm cả bộ): chỉ một lần ghi, một lần thông báo, một lần đồng bộ. */
export async function saveVocabActions(scope: string, actions: readonly VocabAction[], now: Date = new Date()) {
  if (!actions.length) return readVocab(scope);
  await mergeEvents(scope, actions.map((action, index) => vocabEvent(action, new Date(now.getTime() + index))));
  notify();
  void flushVocab(scope);
  return readVocab(scope);
}

export function newCustomId() {
  return "custom-" + [...globalThis.crypto.getRandomValues(new Uint8Array(6))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Thêm thẻ tự soạn: lưu vào danh sách thẻ cá nhân và tự đưa vào bộ "Của tôi". */
export async function addCustomSense(scope: string, input: Omit<CustomSense, "id" | "createdAt">) {
  const card: CustomSense = { ...input, id: newCustomId(), createdAt: new Date().toISOString() };
  await changePhase1<CustomLog>(customKey(scope), (current = emptyCustom) => ({ ...current, cards: [...current.cards, card] }));
  await saveVocabAction(scope, { kind: "save", senseId: card.id });
  return card;
}

export async function removeCustomSense(scope: string, id: string) {
  await changePhase1<CustomLog>(customKey(scope), (current = emptyCustom) => ({
    cards: current.cards.filter((card) => card.id !== id),
    removed: current.synced.includes(id) ? [...new Set([...current.removed, id])] : current.removed,
    synced: current.synced.filter((item) => item !== id),
  }));
  return saveVocabAction(scope, { kind: "drop", senseId: id });
}

/** Thêm nhiều thẻ tự soạn (nhập CSV) và đưa vào bộ "Của tôi" trong một lượt. */
export async function addCustomSenses(scope: string, inputs: readonly Omit<CustomSense, "id" | "createdAt">[]) {
  const stamp = new Date();
  const cards: CustomSense[] = inputs.map((input) => ({ ...input, id: newCustomId(), createdAt: stamp.toISOString() }));
  await changePhase1<CustomLog>(customKey(scope), (current = emptyCustom) => ({ ...current, cards: [...current.cards, ...cards] }));
  await saveVocabActions(scope, cards.map((card) => ({ kind: "save" as const, senseId: card.id })), stamp);
  return cards;
}
