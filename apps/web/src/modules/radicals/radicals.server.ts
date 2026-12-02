import "server-only";
import { radicalsSchema, type Radical, type RadicalFamily } from "../../../../../packages/content-schema/src/phase2-radicals.ts";
import data from "../../../../../content/zh/phase2/radicals-hsk1.json";

// Nhập JSON tĩnh để bộ đóng gói đưa dữ liệu vào bản build (không đọc đĩa lúc chạy).
const parsed = radicalsSchema.parse(data);

export const radicals: Radical[] = parsed.radicals;
export const families: RadicalFamily[] = parsed.families;

const byId = new Map(radicals.map((radical) => [radical.id, radical]));

export function getRadical(id: string): Radical | undefined {
  return byId.get(id);
}
