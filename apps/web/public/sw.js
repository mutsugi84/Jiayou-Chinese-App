const SHELL_CACHE = "jiayou-shell-v1";
const STATIC_PATH = "/_next/static/";
const SHELL_ROUTES = ["/", "/today", "/offline"];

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
  const pages = await Promise.all(SHELL_ROUTES.map(async (path) => {
    const response = await fetch(path, { cache: "reload", credentials: "omit" });
    if (!response.ok) throw new Error("Shell unavailable");
    const html = await response.clone().text();
    const assets = Array.from(html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g),
      ([, url]) => url.replaceAll("&amp;", "&"));
    return { path, response, assets };
  }));
  const assets = [...new Set(pages.flatMap((page) => page.assets))];
  if (!assets.length) throw new Error("Shell assets unavailable");
  const cache = await caches.open(SHELL_CACHE);
  await cache.addAll(assets);
  await Promise.all(pages.map(({ path, response }) => cache.put(path, response)));
}

self.addEventListener("message", (event) => {
  if (event.data !== "cache-shell") return;
  event.waitUntil(cacheShell().then(
    () => event.ports[0]?.postMessage("ready"),
    () => Promise.all(SHELL_ROUTES.map((path) => caches.match(path, { cacheName: SHELL_CACHE }))).then((pages) => {
      event.ports[0]?.postMessage(pages.every(Boolean) ? "ready" : "unavailable");
    }),
  ));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== "GET") return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => (
      await caches.match(url.pathname, { cacheName: SHELL_CACHE })
        ?? await caches.match("/offline", { cacheName: SHELL_CACHE })
        ?? Response.error()
    )));
  } else if (url.pathname.startsWith(STATIC_PATH)) {
    event.respondWith((async () => (
      await caches.match(request, { cacheName: SHELL_CACHE }) ?? fetch(request)
    ))());
  }
});
