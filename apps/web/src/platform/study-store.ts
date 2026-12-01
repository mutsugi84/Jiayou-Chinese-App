import type { StudyEvent } from "@jiayou/lang-zh/lesson";
import { emptyProfile, type Profile } from "@/modules/study/session";

type StoredEvent = { scope: string; event: StudyEvent; pending: boolean };

function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("jiayou-study", 3);
    request.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion < 1) {
        const store = request.result.createObjectStore("events", { keyPath: ["scope", "event.id"] });
        store.createIndex("scope", "scope");
      }
      if (oldVersion < 2) request.result.createObjectStore("profiles");
      if (oldVersion < 3) request.result.createObjectStore("phase1");
    };
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Study database upgrade is blocked by another tab."));
    };
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) {
        database.close();
        return;
      }
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function readPhase1<T>(key: string): Promise<T | undefined> {
  const request = await transaction("readonly", (tx) => tx.objectStore("phase1").get(key), ["phase1"]);
  return request.result;
}

export async function changePhase1<T>(key: string, change: (current: T | undefined) => T): Promise<void> {
  await transaction("readwrite", (tx) => {
    const store = tx.objectStore("phase1");
    const request = store.get(key);
    request.onsuccess = () => store.put(change(request.result), key);
  }, ["phase1"]);
}

async function transaction<T>(
  mode: IDBTransactionMode,
  apply: (tx: IDBTransaction) => T,
  stores: string[] = ["events"],
): Promise<T> {
  const database = await openStore();
  try {
    return await new Promise((resolve, reject) => {
      const tx = database.transaction(stores, mode);
      tx.onabort = () => reject(tx.error);
      const result = apply(tx);
      tx.oncomplete = () => resolve(result);
    });
  } finally {
    database.close();
  }
}

export async function readEvents(scope: string): Promise<StoredEvent[]> {
  const request = await transaction("readonly", (tx) => tx.objectStore("events").index("scope").getAll(scope));
  return request.result;
}

export async function saveEvent(scope: string, event: StudyEvent, checkpointId: string) {
  await transaction("readwrite", (tx) => {
    tx.objectStore("events").add({ scope, event, pending: scope !== "guest" });
    const store = tx.objectStore("profiles");
    const request = store.get(scope);
    request.onsuccess = () => {
      const profile: Profile | undefined = request.result;
      if (profile?.checkpoint?.id === checkpointId) store.put({ ...profile, checkpoint: null }, scope);
    };
  }, ["events", "profiles"]);
}

export async function acknowledge(scope: string, events: StudyEvent[]) {
  await transaction("readwrite", (tx) => {
    const store = tx.objectStore("events");
    for (const event of events) store.put({ scope, event, pending: false });
  });
}

export async function importEvents(scope: string, events: StudyEvent[]) {
  await transaction("readwrite", (tx) => {
    const store = tx.objectStore("events");
    for (const event of events) {
      const existing = store.get([scope, event.id]);
      existing.onsuccess = () => {
        if (!existing.result) store.add({ scope, event, pending: true });
      };
    }
  });
}

export async function readProfile(scope: string): Promise<Profile> {
  const request = await transaction("readonly", (tx) => tx.objectStore("profiles").get(scope), ["profiles"]);
  return request.result ?? emptyProfile;
}

export async function updateProfile(scope: string, change: (profile: Profile) => Profile): Promise<Profile> {
  let result = emptyProfile;
  await transaction("readwrite", (tx) => {
    const store = tx.objectStore("profiles");
    const request = store.get(scope);
    request.onsuccess = () => {
      result = change(request.result ?? emptyProfile);
      store.put(result, scope);
    };
  }, ["profiles"]);
  return result;
}
