import { audioManifest } from "@jiayou/lang-zh/lesson";

async function cacheKey() {
  return new URL(audioManifest.path, location.origin).href;
}

export async function readDownloadedAudio() {
  if (!("caches" in window)) return null;
  const cache = await caches.open(audioManifest.cacheName);
  const response = await cache.match(await cacheKey());
  if (!response) return null;
  const blob = await response.blob();
  return await hasExpectedBytes(blob) ? blob : null;
}

async function hasExpectedBytes(blob: Blob) {
  if (blob.size !== audioManifest.bytes) return false;
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex === audioManifest.sha256;
}

export async function downloadAudio() {
  const url = await cacheKey();
  const response = await fetch(url, { cache: "reload", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error("Audio chưa tải được.");
  if (!(await hasExpectedBytes(await response.clone().blob()))) throw new Error("Tệp tải chưa khớp phiên bản của bài.");
  const cache = await caches.open(audioManifest.cacheName);
  await cache.put(url, response);
}

export async function removeAudio() {
  await caches.delete(audioManifest.cacheName);
}
