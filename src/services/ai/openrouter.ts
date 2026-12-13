import {
  resolveTokenUsage,
  type CatalogModelInfo,
  type FreeModelInfo,
  type LLMMessage,
  type LLMProvider,
  type LLMRequestOptions,
  type LLMResponse,
  type ProviderKeyInfo,
  type SubagentProfile,
  type SubagentRole,
} from "@/services/ai/base";

interface OpenRouterCatalogItem {
  id: string;
  name?: string;
  context_length?: number;
  architecture?: {
    input_modalities?: string[];
    output_modalities?: string[];
  };
  pricing?: {
    prompt?: string;
    completion?: string;
  };
  supported_parameters?: string[];
}

const DEFAULT_BASE_URL = "https://openrouter.ai/api/v1";
const CATALOG_TTL_MS = 10 * 60 * 1000;
const KEY_INFO_TTL_MS = 2 * 60 * 1000;

let cachedCatalog: { items: CatalogModelInfo[]; fetchedAt: number } | null =
  null;
let cachedKeyInfo: { info: ProviderKeyInfo; fetchedAt: number } | null = null;

export const SUBAGENT_PROFILES: Record<SubagentRole, SubagentProfile> = {
  content_writer: {
    role: "content_writer",
    title: "Content Strategist & Interactive Writer",
    purpose:
      "Proposes interactive post angles from your title, writes natural LinkedIn posts, hooks, CTAs, and hashtags.",
    preferredFamilies: ["meta", "gemma", "llama", "deepseek", "nemotron"],
    recommendedModels: ["openrouter/free"],
  },
  visual_designer: {
    role: "visual_designer",
    title: "Visual Designer & Cap Guard",
    purpose:
      "Generates content-linked SVG/HTML infographic specs for local $0 PNG rendering within daily/post limits.",
    preferredFamilies: ["gemma", "qwen", "meta", "nemotron", "deepseek"],
    recommendedModels: ["openrouter/free"],
  },
  pdf_architect: {
    role: "pdf_architect",
    title: "Interactive PDF Architect",
    purpose:
      "Structures long-form guides, carousels, TOC anchors, embedded images, and clickable CTAs into interactive PDFs.",
    preferredFamilies: ["meta", "nemotron", "gemma", "qwen", "llama"],
    recommendedModels: ["openrouter/free"],
  },
  quality_guard: {
    role: "quality_guard",
    title: "Quality & Readability Reviewer",
    purpose:
      "Checks readability, keyword placement, cliché avoidance, and JSON schema compliance.",
    preferredFamilies: ["gemma", "flint", "liquid", "mistral", "nemotron"],
    recommendedModels: ["openrouter/free"],
  },
};

function detectFamily(modelId: string): string {
  const lower = modelId.toLowerCase();
  if (lower.startsWith("meta/")) return "meta";
  if (lower.includes("llama")) return "llama";
  if (lower.includes("gemma")) return "gemma";
  if (lower.includes("nemotron")) return "nemotron";
  if (lower.includes("qwen")) return "qwen";
  if (lower.includes("deepseek")) return "deepseek";
  if (lower.includes("mistral")) return "mistral";
  if (lower.includes("flint")) return "flint";
  if (lower.includes("lfm") || lower.includes("liquid")) return "liquid";
  return "other";
}

function isTextChatModel(item: OpenRouterCatalogItem): boolean {
  if (item.id.startsWith("~")) return false;
  const out = item.architecture?.output_modalities;
  if (Array.isArray(out) && (!out.includes("text") || out.includes("audio"))) {
    return false;
  }
  return true;
}

function isModelFree(item: OpenRouterCatalogItem): boolean {
  if (item.id === "openrouter/free" || item.id.endsWith(":free")) return true;
  const p = Number(item.pricing?.prompt ?? NaN);
  const c = Number(item.pricing?.completion ?? NaN);
  return p === 0 && c === 0;
}

export function maskApiKey(apiKey?: string): string | null {
  if (!apiKey) return null;
  if (apiKey.length <= 12) return "****";
  return `${apiKey.slice(0, 9)}...${apiKey.slice(-4)}`;
}

export async function getOpenRouterKeyInfo(
  forceRefresh = false
): Promise<ProviderKeyInfo> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return { configured: false, keyHint: null };
  }

  if (
    !forceRefresh &&
    cachedKeyInfo &&
    Date.now() - cachedKeyInfo.fetchedAt < KEY_INFO_TTL_MS
  ) {
    return cachedKeyInfo.info;
  }

  const baseUrl = process.env.OPENROUTER_BASE_URL || DEFAULT_BASE_URL;
  const info: ProviderKeyInfo = {
    configured: true,
    keyHint: maskApiKey(apiKey),
  };

  try {
    const res = await fetch(`${baseUrl}/key`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          label?: string | null;
          limit_remaining?: number | null;
          usage?: number | null;
          is_free_tier?: boolean | null;
        };
      };
      if (json.data) {
        info.label = json.data.label ?? null;
        info.limitRemaining = json.data.limit_remaining ?? null;
        info.usage = json.data.usage ?? null;
        info.isFreeTier = json.data.is_free_tier ?? null;
      }
    }
  } catch {
    // Key endpoint is informational; ignore network errors
  }

  cachedKeyInfo = { info, fetchedAt: Date.now() };
  return info;
}

export async function fetchOpenRouterCatalogModels(
  forceRefresh = false
): Promise<CatalogModelInfo[]> {
  if (
    !forceRefresh &&
    cachedCatalog &&
    Date.now() - cachedCatalog.fetchedAt < CATALOG_TTL_MS
  ) {
    return cachedCatalog.items;
  }

  const baseUrl = process.env.OPENROUTER_BASE_URL || DEFAULT_BASE_URL;
  const apiKey = process.env.OPENROUTER_API_KEY;

  const res = await fetch(`${baseUrl}/models`, {
    headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch OpenRouter catalog (${res.status})`);
  }

  const json = (await res.json()) as { data?: OpenRouterCatalogItem[] };
  const rawList = Array.isArray(json.data) ? json.data : [];

  const catalogItems: CatalogModelInfo[] = rawList
    .filter(isTextChatModel)
    .map((m) => ({
      id: m.id,
      name: m.name || m.id,
      contextLength: m.context_length ?? 8192,
      supportsJson:
        Array.isArray(m.supported_parameters) &&
        m.supported_parameters.includes("response_format"),
      family: detectFamily(m.id),
      provider: "openrouter" as const,
      isFree: isModelFree(m),
      pricingPrompt: m.pricing?.prompt,
      pricingCompletion: m.pricing?.completion,
    }))
    .sort((a, b) => {
      if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
      return b.contextLength - a.contextLength;
    });

  cachedCatalog = { items: catalogItems, fetchedAt: Date.now() };
  return catalogItems;
}

export async function fetchOpenRouterFreeModels(
  forceRefresh = false
): Promise<FreeModelInfo[]> {
  const catalog = await fetchOpenRouterCatalogModels(forceRefresh);
  return catalog.filter((m) => m.isFree && m.id.endsWith(":free"));
}

export function rankFreeModelsForRole(
  role: SubagentRole,
  catalog: FreeModelInfo[]
): string[] {
  const profile = SUBAGENT_PROFILES[role];
  const scored = catalog.map((model) => {
    const familyIndex = profile.preferredFamilies.indexOf(model.family);
    const familyScore =
      familyIndex === -1
        ? 0
        : (profile.preferredFamilies.length - familyIndex) * 100;
    const contextBonus = Math.min(model.contextLength / 8192, 25);
    const jsonBonus = model.supportsJson ? 40 : 0;
    return {
      id: model.id,
      score: familyScore + contextBonus + jsonBonus,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const topIds = scored.slice(0, 4).map((s) => s.id);
  if (!topIds.includes("openrouter/free")) {
    topIds.push("openrouter/free");
  }
  return topIds;
}

export class OpenRouterProvider implements LLMProvider {
  readonly name = "openrouter" as const;

  async generateText(
    messages: LLMMessage[],
    options: LLMRequestOptions
  ): Promise<LLMResponse> {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY is not configured in .env");
    }

    const baseUrl = process.env.OPENROUTER_BASE_URL || DEFAULT_BASE_URL;
    const requestedModel = options.modelOverride || "openrouter/free";
    let candidates: string[];

    if (options.modelOverride) {
      const isFreeSelection =
        options.modelOverride === "openrouter/free" ||
        options.modelOverride.endsWith(":free");
      candidates =
        isFreeSelection && options.modelOverride !== "openrouter/free"
          ? [options.modelOverride, "openrouter/free"]
          : [options.modelOverride];
    } else {
      try {
        const catalog = await fetchOpenRouterFreeModels();
        candidates = rankFreeModelsForRole(options.subagentRole, catalog);
      } catch {
        candidates = ["openrouter/free"];
      }
    }

    const attempts: string[] = [];
    let lastError = "No OpenRouter candidates succeeded";

    for (const model of candidates) {
      attempts.push(model);
      const started = Date.now();

      try {
        const sendRequest = (strictOptions: boolean) =>
          fetch(`${baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer":
                process.env.OPENROUTER_APP_URL || "http://localhost:3000",
              "X-Title":
                process.env.OPENROUTER_APP_NAME || "LinkedIn Content Studio",
            },
            body: JSON.stringify({
              model,
              messages,
              temperature: options.temperature ?? 0.7,
              // Ensure reasoning-enabled free models still have token budget for final text
              max_tokens: Math.max(options.maxTokens ?? 1200, 1200),
              ...(strictOptions
                ? {
                    reasoning: { effort: "minimal" },
                    ...(options.jsonMode
                      ? { response_format: { type: "json_object" } }
                      : {}),
                  }
                : {}),
            }),
          });

        let res = await sendRequest(true);
        if (res.status === 400) {
          res = await sendRequest(false);
        }

        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          lastError = `${model} -> HTTP ${res.status}: ${errText.slice(0, 200)}`;
          if ([400, 404, 429, 500, 502, 503, 504].includes(res.status)) {
            continue;
          }
          throw new Error(lastError);
        }

        const data = (await res.json()) as {
          model?: string;
          choices?: Array<{ message?: { content?: string | null } }>;
          usage?: {
            prompt_tokens?: number;
            completion_tokens?: number;
            total_tokens?: number;
          };
        };

        const content = data.choices?.[0]?.message?.content?.trim();
        if (!content) {
          lastError = `${model} returned empty content`;
          continue;
        }

        return {
          content,
          model: data.model || model,
          requestedModel,
          provider: "openrouter",
          subagentRole: options.subagentRole,
          latencyMs: Date.now() - started,
          attempts,
          usage: resolveTokenUsage(messages, content, {
            promptTokens: data.usage?.prompt_tokens,
            completionTokens: data.usage?.completion_tokens,
            totalTokens: data.usage?.total_tokens,
          }),
        };
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    throw new Error(`OpenRouter request failed: ${lastError}`);
  }
}
