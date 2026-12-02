export type AiTask = "reply" | "tutor" | "reflection" | "rewrite" | (string & {});

export type Result<T> =
  | { ok: true; value: T; provider: string; mock: boolean }
  | { ok: false; code: "AI_OFF" | "TIMEOUT" | "CIRCUIT_OPEN" | "INVALID_OUTPUT" | "PROVIDER_ERROR" | "QUOTA" | "NO_PROVIDER"; error: string };

export type SafeSchema<T> = {
  safeParse(value: unknown): { success: true; data: T } | { success: false; error: unknown };
};

export type ProviderRequest = {
  task: AiTask;
  input: unknown;
  timeoutMs: number;
};

export interface AiProvider {
  name: "mock" | "gemini" | "groq" | "openrouter";
  mock: boolean;
  enabled: boolean;
  apiKeyEnv: string | null;
  generate(request: ProviderRequest): Promise<unknown>;
}

export type ProviderConfig = {
  name: "gemini" | "groq" | "openrouter";
  enabled: boolean;
  apiKeyEnv: string;
};

export class MockProvider implements AiProvider {
  name = "mock" as const;
  mock = true;
  enabled = true;
  apiKeyEnv = null;
  private readonly value: unknown;
  private readonly onGenerate?: () => Promise<void> | void;

  constructor(
    value: unknown,
    onGenerate?: () => Promise<void> | void,
  ) {
    this.value = value;
    this.onGenerate = onGenerate;
  }

  async generate(request: ProviderRequest): Promise<unknown> {
    await this.onGenerate?.();
    void request;
    if (this.value === null) throw new Error("network");
    return this.value;
  }
}

type CircuitOptions = {
  failureThreshold: number;
  resetMs: number;
  now: () => number;
};

type RouterOptions = {
  providers: readonly AiProvider[];
  aiEnabled: boolean;
  circuit?: Partial<CircuitOptions>;
  cache?: Map<string, unknown>;
};

const jitter = (attempt: number, random = Math.random) =>
  Math.min(1000, 100 * (2 ** attempt) + Math.floor(random() * 100));

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) throw new Error("timeoutMs must be a positive integer");
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function createAiRouter(options: RouterOptions) {
  const now = options.circuit?.now ?? (() => Date.now());
  const circuit: CircuitOptions = {
    failureThreshold: options.circuit?.failureThreshold ?? 3,
    resetMs: options.circuit?.resetMs ?? 60_000,
    now,
  };
  let failures = 0;
  let openedAt: number | null = null;
  const cache = options.cache ?? new Map<string, unknown>();

  return {
    async generate<T>(request: {
      task: AiTask;
      input: unknown;
      schema: SafeSchema<T>;
      timeoutMs: number;
    }): Promise<Result<T>> {
      if (!options.aiEnabled) return { ok: false, code: "AI_OFF", error: "AI is disabled." };
      if (openedAt !== null) {
        if (now() - openedAt < circuit.resetMs) {
          return { ok: false, code: "CIRCUIT_OPEN", error: "Circuit breaker is open." };
        }
        failures = 0;
        openedAt = null;
      }

      const providers = options.providers.filter((provider) => provider.enabled);
      if (providers.length === 0) return { ok: false, code: "NO_PROVIDER", error: "No AI provider is enabled." };

      const cacheKey = JSON.stringify([request.task, request.input, request.timeoutMs]);
      if (cache.has(cacheKey)) {
        const parsed = request.schema.safeParse(cache.get(cacheKey));
        if (parsed.success) return { ok: true, value: parsed.data, provider: "cache", mock: true };
      }

      for (const provider of providers) {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const raw = await withTimeout(provider.generate({
              task: request.task,
              input: request.input,
              timeoutMs: request.timeoutMs,
            }), request.timeoutMs);
            const parsed = request.schema.safeParse(raw);
            if (!parsed.success) {
              return { ok: false, code: "INVALID_OUTPUT", error: "Provider output did not match the Zod schema." };
            }
            failures = 0;
            cache.set(cacheKey, parsed.data);
            return { ok: true, value: parsed.data, provider: provider.name, mock: provider.mock };
          } catch (error) {
            const message = error instanceof Error ? error.message : "Provider request failed.";
            if (message === "timeout") return { ok: false, code: "TIMEOUT", error: "Provider timed out." };
            if (/\b(429|quota|rate.?limit)\b/i.test(message)) {
              return { ok: false, code: "QUOTA", error: "Provider quota or rate limit reached." };
            }
            failures++;
            if (failures >= circuit.failureThreshold) {
              openedAt = now();
              return { ok: false, code: "CIRCUIT_OPEN", error: "Circuit breaker opened after repeated failures." };
            }
            if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, jitter(attempt)));
          }
        }
      }
      return { ok: false, code: "PROVIDER_ERROR", error: "No provider could complete the request." };
    },
    status() {
      return {
        aiEnabled: options.aiEnabled,
        circuitOpen: openedAt !== null,
        failures,
        cacheSize: cache.size,
        providers: options.providers.map((provider) => ({
          name: provider.name,
          mock: provider.mock,
          enabled: provider.enabled,
          hasKey: provider.apiKeyEnv !== null,
        })),
      };
    },
  };
}

export function loadAiProviderConfig(env: Readonly<Record<string, string | undefined>> = process.env): {
  aiEnabled: boolean;
  providers: Array<{ name: "gemini" | "groq" | "openrouter"; enabled: boolean; apiKeyEnv: string | null }>;
} {
  const mock = env.JIAYOU_AI_MOCK === "1";
  const aiEnabled = env.JIAYOU_AI_ENABLED === "1" && !mock;
  const names = [
    ["gemini", "GEMINI_API_KEY"],
    ["groq", "GROQ_API_KEY"],
    ["openrouter", "OPENROUTER_API_KEY"],
  ] as const;
  return {
    aiEnabled,
    providers: names.map(([name, apiKeyEnv]) => ({
      name,
      enabled: aiEnabled && typeof env[apiKeyEnv] === "string" && env[apiKeyEnv]!.length > 0,
      apiKeyEnv: mock ? null : apiKeyEnv,
    })),
  };
}