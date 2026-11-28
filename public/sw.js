const SHELL_CACHE = "jiayou-shell-v1";
const STATIC_PATH = "/_next/static/";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("jiayou-shell-") && key !== SHELL_CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

async function cacheShell() {
  const response = await fetch("/", { cache: "reload", credentials: "omit" });
  if (!response.ok) throw new Error("Shell unavailable");
  const html = await response.clone().text();
  const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)]
    .map(([, url]) => url.replaceAll("&amp;", "&")))];
  if (!assets.length) throw new Error("Shell assets unavailable");
  const cache = await caches.open(SHELL_CACHE);
  await cache.addAll(assets);
  await cache.put("/", response);
}

self.addEventListener("message", (event) => {
  if (event.data !== "cache-shell") return;
  event.waitUntil(cacheShell().then(
    () => event.ports[0]?.postMessage("ready"),
    () => caches.match("/", { cacheName: SHELL_CACHE }).then((shell) => {
      event.ports[0]?.postMessage(shell ? "ready" : "unavailable");
    }),
  ));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== "GET") return;
  if (request.mode === "navigate" && url.pathname === "/") {
    event.respondWith(fetch(request).catch(async () => (
      await caches.match("/", { cacheName: SHELL_CACHE }) ?? Response.error()
    )));
  } else if (url.pathname.startsWith(STATIC_PATH)) {
    event.respondWith((async () => (
      await caches.match(request, { cacheName: SHELL_CACHE }) ?? fetch(request)
    ))());
  }
});
