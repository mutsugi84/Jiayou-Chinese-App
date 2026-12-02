import "server-only";
import { grammarSchema, type GrammarPoint } from "../../../../../packages/content-schema/src/phase2-grammar";
import raw from "../../../../../content/zh/phase2/grammar-hsk1.json";

// Nhập JSON tĩnh để bộ đóng gói đưa dữ liệu vào bản build.
const data = grammarSchema.parse(raw);

export const grammarPoints: GrammarPoint[] = data.points;

export function getGrammarPoint(id: string): GrammarPoint | undefined {
  return grammarPoints.find((point) => point.id === id);
}
