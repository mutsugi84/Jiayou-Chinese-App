import type { StudyEvent } from "@/modules/study/pack";

type StoredEvent = { scope: string; event: StudyEvent; pending: boolean };

function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("jiayou-study", 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore("events", { keyPath: ["scope", "event.id"] });
      store.createIndex("scope", "scope");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transaction<T>(
  mode: IDBTransactionMode,
  apply: (store: IDBObjectStore) => T,
): Promise<T> {
  const database = await openStore();
  try {
    return await new Promise((resolve, reject) => {
      const tx = database.transaction("events", mode);
      tx.onabort = () => reject(tx.error);
      const result = apply(tx.objectStore("events"));
      tx.oncomplete = () => resolve(result);
    });
  } finally {
    database.close();
  }
}

export async function readEvents(scope: string): Promise<StoredEvent[]> {
  const request = await transaction("readonly", (store) => store.index("scope").getAll(scope));
  return request.result;
}

export async function saveEvent(scope: string, event: StudyEvent) {
  await transaction("readwrite", (store) => store.add({ scope, event, pending: scope !== "guest" }));
}

export async function acknowledge(scope: string, events: StudyEvent[]) {
  await transaction("readwrite", (store) => {
    for (const event of events) store.put({ scope, event, pending: false });
  });
}

export async function importEvents(scope: string, events: StudyEvent[]) {
  await transaction("readwrite", (store) => {
    for (const event of events) {
      const existing = store.get([scope, event.id]);
      existing.onsuccess = () => {
        if (!existing.result) store.add({ scope, event, pending: true });
      };
    }
  });
}
