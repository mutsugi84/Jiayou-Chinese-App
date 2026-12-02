import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import index from "../../../../../../content/zh/strokes/index.json";

export async function GET(request: Request) {
  if (process.env.JIAYOU_ENABLE_STROKES === "0") {
    return Response.json({ chars: [] });
  }
  const char = new URL(request.url).searchParams.get("char");
  if (char === null) return Response.json({ chars: index.chars });
  const name = char === "license" ? "ARPHICPL.TXT" : index.chars.includes(char) ? char.codePointAt(0)?.toString(16) + ".json" : null;
  if (!name) return new Response(null, { status: 404 });
  for (const root of [process.cwd(), resolve(process.cwd(), "../..")]) {
    try {
      const data = await readFile(resolve(root, "content/zh/strokes", name), "utf8");
      return new Response(data, { headers: { "Content-Type": char === "license" ? "text/plain; charset=utf-8" : "application/json", Link: '</api/strokes?char=license>; rel="license"' } });
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
    }
  }
  return new Response(null, { status: 404 });
}
