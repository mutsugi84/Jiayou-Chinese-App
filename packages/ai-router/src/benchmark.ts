/**
 * AI Router Benchmark Harness (P3-3, §8.4)
 *
 * Chạy các tác vụ AI qua router với bộ mẫu vàng (golden set) và đo:
 * - tỉ lệ qua rubric (schema pass)
 * - lỗi cấu trúc
 * - CER (nếu có đáp án chuẩn)
 * - độ trễ P50/P95
 * - hành vi fallback
 *
 * Số liệu THẬT chỉ khi có khóa nhà cung cấp (JIAYOU_AI_ENABLED=1 + khóa).
 * Còn lại ghi "chưa đo" — không bịa số.
 */
import { createAiRouter, MockProvider, loadAiProviderConfig } from "./index.ts";

export type BenchmarkSample = {
  id: string;
  task: string;
  input: unknown;
  /** đáp án chuẩn để tính CER (nếu có) */
  reference?: string;
};

export type BenchmarkTaskResult = {
  task: string;
  samples: number;
  schemaPass: number;
  structureErrors: number;
  cer: number | null;
  latencyP50: number | null;
  latencyP95: number | null;
  fallbackRate: number;
  measured: boolean;
  note: string;
};

export type BenchmarkReport = {
  generatedAt: string;
  aiEnabled: boolean;
  providerCount: number;
  tasks: BenchmarkTaskResult[];
  overall: string;
};

const GOLDEN_SETS: Record<string, BenchmarkSample[]> = {
  reply: [
    { id: "reply-1", task: "reply", input: { message: "你好", level: "HSK1" }, reference: "你好" },
    { id: "reply-2", task: "reply", input: { message: "谢谢", level: "HSK1" }, reference: "不客气" },
  ],
  tutor: [
    { id: "tutor-1", task: "tutor", input: { question: "为什么用 了?", level: "HSK1" } },
  ],
  reflection: [
    { id: "reflection-1", task: "reflection", input: { attempt: "我 是 学生", level: "HSK1" } },
  ],
};

function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

function cer(reference: string, hypothesis: string): number {
  const r = reference.replace(/\s/g, "");
  const h = hypothesis.replace(/\s/g, "");
  if (r.length === 0) return h.length === 0 ? 0 : 1;
  let prev = Array.from({ length: h.length + 1 }, (_, i) => i);
  for (let i = 1; i <= r.length; i++) {
    const cur = [i];
    for (let j = 1; j <= h.length; j++) {
      const cost = r[i - 1] === h[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[h.length] / r.length;
}

const objectSchema = (shape: Record<string, { type: string; literal?: unknown }>) => ({
  safeParse(value: unknown) {
    if (!value || typeof value !== "object") return { success: false as const, error: new Error("Invalid object") };
    for (const [key, expected] of Object.entries(shape)) {
      const v = (value as Record<string, unknown>)[key];
      if (typeof v !== expected.type) return { success: false as const, error: new Error(`Invalid ${key}`) };
      if (expected.literal !== undefined && v !== expected.literal) return { success: false as const, error: new Error(`Invalid ${key}`) };
    }
    return { success: true as const, data: value };
  },
});

export async function runBenchmark(options: {
  env?: Readonly<Record<string, string | undefined>>;
  mockValue?: unknown;
} = {}): Promise<BenchmarkReport> {
  const env = options.env ?? process.env;
  const config = loadAiProviderConfig(env);
  const mock = new MockProvider(options.mockValue ?? { ok: true, text: "你好" });
  const router = createAiRouter({
    providers: config.aiEnabled ? [] : [mock],
    aiEnabled: true,
  });

  const tasks: BenchmarkTaskResult[] = [];
  for (const [task, samples] of Object.entries(GOLDEN_SETS)) {
    let schemaPass = 0;
    let structureErrors = 0;
    const latencies: number[] = [];
    const cers: number[] = [];
    let fallback = 0;

    for (const sample of samples) {
      const start = performance.now();
      const result = await router.generate({
        task: sample.task,
        input: sample.input,
        schema: objectSchema({ ok: { type: "boolean", literal: true } }),
        timeoutMs: 8000,
      });
      latencies.push(performance.now() - start);
      if (result.ok) {
        schemaPass++;
        if (sample.reference && typeof result.value === "object" && result.value !== null) {
          const text = (result.value as Record<string, unknown>).text;
          if (typeof text === "string") cers.push(cer(sample.reference, text));
        }
      } else {
        structureErrors++;
        if (result.code === "CIRCUIT_OPEN" || result.code === "PROVIDER_ERROR") fallback++;
      }
    }

    const measured = config.aiEnabled && config.providers.some((p) => p.enabled);
    tasks.push({
      task,
      samples: samples.length,
      schemaPass,
      structureErrors,
      cer: cers.length > 0 ? cers.reduce((a, b) => a + b, 0) / cers.length : null,
      latencyP50: percentile(latencies, 50),
      latencyP95: percentile(latencies, 95),
      fallbackRate: samples.length > 0 ? fallback / samples.length : 0,
      measured,
      note: measured ? "đo thật" : "chưa đo (mock, không có khóa nhà cung cấp)",
    });
  }

  const allMeasured = tasks.every((t) => t.measured);
  return {
    generatedAt: new Date().toISOString(),
    aiEnabled: config.aiEnabled,
    providerCount: config.providers.filter((p) => p.enabled).length,
    tasks,
    overall: allMeasured ? "đã đo thật" : "chưa đo thật — dùng mock, ghi rõ khi báo cáo",
  };
}