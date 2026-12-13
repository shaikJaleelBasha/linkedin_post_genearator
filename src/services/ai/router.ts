import type {
  CatalogModelInfo,
  FreeModelInfo,
  LLMMessage,
  LLMRequestOptions,
  LLMResponse,
  ProviderKeyInfo,
  SubagentProfile,
  SubagentRole,
} from "@/services/ai/base";
import { parseJsonFromLLM } from "@/services/ai/base";
import {
  OpenRouterProvider,
  SUBAGENT_PROFILES,
  fetchOpenRouterCatalogModels,
  getOpenRouterKeyInfo,
  rankFreeModelsForRole,
} from "@/services/ai/openrouter";
import { OllamaProvider, fetchOllamaModels } from "@/services/ai/ollama";

const openRouter = new OpenRouterProvider();
const ollama = new OllamaProvider();

export interface SubagentOverview extends SubagentProfile {
  recommendedModels: string[];
}

export async function getSubagentCatalogOverview(forceRefresh = false): Promise<{
  provider: "openrouter" | "ollama";
  openRouterConfigured: boolean;
  keyInfo: ProviderKeyInfo;
  defaultModel: string;
  catalogError: string | null;
  freeModels: FreeModelInfo[];
  accessibleModels: CatalogModelInfo[];
  subagents: SubagentOverview[];
}> {
  const provider: "openrouter" | "ollama" =
    process.env.AI_PROVIDER === "ollama" ? "ollama" : "openrouter";
  const openRouterConfigured = Boolean(process.env.OPENROUTER_API_KEY);
  let catalogError: string | null = null;

  const [keyInfo, catalogModels, ollamaModels] = await Promise.all([
    openRouterConfigured
      ? getOpenRouterKeyInfo(forceRefresh)
      : Promise.resolve<ProviderKeyInfo>({ configured: false, keyHint: null }),
    openRouterConfigured
      ? fetchOpenRouterCatalogModels(forceRefresh).catch((err) => {
          catalogError =
            err instanceof Error ? err.message : "Failed to load model catalog";
          return [] as CatalogModelInfo[];
        })
      : Promise.resolve<CatalogModelInfo[]>([]),
    provider === "ollama"
      ? fetchOllamaModels()
      : Promise.resolve<CatalogModelInfo[]>([]),
  ]);

  const freeModels: FreeModelInfo[] = catalogModels.filter(
    (m) => m.isFree && m.id.endsWith(":free")
  );
  const accessibleModels: CatalogModelInfo[] =
    provider === "ollama" ? ollamaModels : catalogModels;

  const subagents: SubagentOverview[] = (
    Object.keys(SUBAGENT_PROFILES) as SubagentRole[]
  ).map((role) => ({
    ...SUBAGENT_PROFILES[role],
    recommendedModels:
      freeModels.length > 0
        ? rankFreeModelsForRole(role, freeModels)
        : [
            provider === "ollama"
              ? process.env.OLLAMA_MODEL || "llama3.1"
              : "openrouter/free",
          ],
  }));

  return {
    provider,
    openRouterConfigured,
    keyInfo,
    defaultModel:
      provider === "ollama"
        ? process.env.OLLAMA_MODEL || "llama3.1"
        : "openrouter/free",
    catalogError,
    freeModels,
    accessibleModels,
    subagents,
  };
}

export async function runSubagentText(
  messages: LLMMessage[],
  options: LLMRequestOptions
): Promise<LLMResponse> {
  const preferred = process.env.AI_PROVIDER || "openrouter";

  if (preferred === "ollama") {
    return ollama.generateText(messages, options);
  }

  try {
    return await openRouter.generateText(messages, options);
  } catch (openRouterErr) {
    if (process.env.OLLAMA_FALLBACK === "true") {
      return ollama.generateText(messages, options);
    }
    throw openRouterErr;
  }
}

export async function runSubagentJSON<T>(
  messages: LLMMessage[],
  options: LLMRequestOptions
): Promise<{ data: T; meta: LLMResponse }> {
  const meta = await runSubagentText(messages, { ...options, jsonMode: true });
  const data = parseJsonFromLLM<T>(meta.content);
  return { data, meta };
}
