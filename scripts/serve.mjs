import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/app.js", ["app.js", "text/javascript"]],
  ["/content.js", ["content.js", "text/javascript"]],
  ["/sdlc", ["sdlc/index.html", "text/html"]],
  ["/sdlc/", ["sdlc/index.html", "text/html"]],
  ["/sdlc/design.css", ["sdlc/design.css", "text/css"]],
  ["/sdlc/design.js", ["sdlc/design.js", "text/javascript"]],
  ["/sdlc/palettes.css", ["../packages/ui/tokens/palettes.css", "text/css"]],
]);

const port = Number(process.env.JIAYOU_PREVIEW_PORT ?? 4173);
const server = createServer(async (request, response) => {
  const asset = assets.get(request.url?.split("?")[0]);
  if (!asset) {
    response.writeHead(404).end();
    return;
  }
  try {
    const [file, mime] = asset;
    const data = await readFile(new URL("../prototype/" + file, import.meta.url));
    response.writeHead(200, { "Content-Type": mime + "; charset=utf-8", "Cache-Control": "no-store" });
    response.end(data);
  } catch {
    response.writeHead(500).end();
  }
});
server.listen(port, "127.0.0.1", () => console.log("Jiayou G0: http://127.0.0.1:" + server.address().port));
