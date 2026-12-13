export type SubagentRole =
  | "content_writer"
  | "visual_designer"
  | "pdf_architect"
  | "quality_guard";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMRequestOptions {
  subagentRole: SubagentRole;
  modelOverride?: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  isEstimated?: boolean;
}

export interface LLMResponse {
  content: string;
  model: string;
  requestedModel?: string;
  provider: "openrouter" | "ollama";
  subagentRole: SubagentRole;
  latencyMs: number;
  attempts: string[];
  usage: TokenUsage;
}

export interface FreeModelInfo {
  id: string;
  name: string;
  contextLength: number;
  supportsJson: boolean;
  family: string;
}

export interface CatalogModelInfo extends FreeModelInfo {
  provider: "openrouter" | "ollama";
  isFree: boolean;
  pricingPrompt?: string;
  pricingCompletion?: string;
}

export interface ProviderKeyInfo {
  configured: boolean;
  keyHint: string | null;
  label?: string | null;
  limitRemaining?: number | null;
  usage?: number | null;
  isFreeTier?: boolean | null;
}

export interface SubagentProfile {
  role: SubagentRole;
  title: string;
  purpose: string;
  preferredFamilies: string[];
  recommendedModels: string[];
}

export interface LLMProvider {
  readonly name: "openrouter" | "ollama";
  generateText(
    messages: LLMMessage[],
    options: LLMRequestOptions
  ): Promise<LLMResponse>;
}

/** Builds a TokenUsage object from provider counts or falls back to character-based estimation. */
export function resolveTokenUsage(
  messages: LLMMessage[],
  completionText: string,
  reported?: {
    promptTokens?: number | null;
    completionTokens?: number | null;
    totalTokens?: number | null;
  }
): TokenUsage {
  const hasPrompt =
    typeof reported?.promptTokens === "number" &&
    Number.isFinite(reported.promptTokens);
  const hasCompletion =
    typeof reported?.completionTokens === "number" &&
    Number.isFinite(reported.completionTokens);

  if (hasPrompt || hasCompletion) {
    const promptTokens = hasPrompt ? Math.max(0, reported!.promptTokens!) : 0;
    const completionTokens = hasCompletion
      ? Math.max(0, reported!.completionTokens!)
      : 0;
    const totalTokens =
      typeof reported?.totalTokens === "number" &&
      Number.isFinite(reported.totalTokens)
        ? Math.max(0, reported.totalTokens)
        : promptTokens + completionTokens;

    return {
      promptTokens,
      completionTokens,
      totalTokens,
      isEstimated: false,
    };
  }

  const promptChars = messages.reduce((sum, m) => sum + m.content.length, 0);
  const promptTokens = Math.max(1, Math.ceil(promptChars / 4));
  const completionTokens = Math.max(1, Math.ceil(completionText.length / 4));
  return {
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
    isEstimated: true,
  };
}

/** Extracts valid JSON even if a free model wraps it in markdown fences. */
export function parseJsonFromLLM<T>(raw: string): T {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error("Model output did not contain valid JSON");
  }
}
