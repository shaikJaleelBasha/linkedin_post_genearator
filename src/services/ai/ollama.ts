import {
  resolveTokenUsage,
  type CatalogModelInfo,
  type LLMMessage,
  type LLMProvider,
  type LLMRequestOptions,
  type LLMResponse,
} from "@/services/ai/base";

export async function fetchOllamaModels(): Promise<CatalogModelInfo[]> {
  const baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  try {
    const res = await fetch(`${baseUrl}/api/tags`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      models?: Array<{ name?: string; model?: string }>;
    };
    const items = Array.isArray(data.models) ? data.models : [];
    return items
      .map((m) => m.name || m.model || "")
      .filter(Boolean)
      .map((id) => ({
        id,
        name: id,
        contextLength: 8192,
        supportsJson: true,
        family: id.split(":")[0] || "ollama",
        provider: "ollama" as const,
        isFree: true,
        pricingPrompt: "0",
        pricingCompletion: "0",
      }));
  } catch {
    return [];
  }
}

export class OllamaProvider implements LLMProvider {
  readonly name = "ollama" as const;

  async generateText(
    messages: LLMMessage[],
    options: LLMRequestOptions
  ): Promise<LLMResponse> {
    const baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
    const model =
      options.modelOverride || process.env.OLLAMA_MODEL || "llama3.1";
    const started = Date.now();

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        ...(options.jsonMode ? { format: "json" } : {}),
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama returned HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      model?: string;
      message?: { content?: string };
      prompt_eval_count?: number;
      eval_count?: number;
    };
    const content = data.message?.content?.trim();
    if (!content) {
      throw new Error("Ollama returned empty content");
    }

    return {
      content,
      model: data.model || model,
      requestedModel: model,
      provider: "ollama",
      subagentRole: options.subagentRole,
      latencyMs: Date.now() - started,
      attempts: [model],
      usage: resolveTokenUsage(messages, content, {
        promptTokens: data.prompt_eval_count,
        completionTokens: data.eval_count,
      }),
    };
  }
}
