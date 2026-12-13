import type { PrismaClient } from "@prisma/client";
import type {
  AiPromptUsageRecord,
  AiUsageTotals,
  EditorPromptMode,
} from "@/types/content";
import type { LLMResponse } from "@/services/ai/base";

const AI_USAGE_KIND = "ai_prompt_usage";

export interface RecordAiPromptUsageInput {
  userId: string;
  postId: string;
  postTopic: string;
  mode: EditorPromptMode;
  promptSummary: string;
  meta: LLMResponse;
}

/** Persists a prompt's model and token usage telemetry into automation_logs. */
export async function recordAiPromptUsage(
  prisma: PrismaClient,
  input: RecordAiPromptUsageInput
): Promise<AiPromptUsageRecord> {
  const requestedModel = input.meta.requestedModel || input.meta.model;
  const details = {
    kind: AI_USAGE_KIND,
    userId: input.userId,
    postId: input.postId,
    postTopic: input.postTopic,
    mode: input.mode,
    promptSummary: input.promptSummary,
    provider: input.meta.provider,
    requestedModel,
    actualModel: input.meta.model,
    attempts: input.meta.attempts,
    promptTokens: input.meta.usage.promptTokens,
    completionTokens: input.meta.usage.completionTokens,
    totalTokens: input.meta.usage.totalTokens,
    isEstimated: Boolean(input.meta.usage.isEstimated),
    latencyMs: input.meta.latencyMs,
  };

  const created = await prisma.automationLog.create({
    data: {
      workflowName: `ai_${input.mode}`,
      entityType: "generated_post",
      entityId: input.postId,
      level: "info",
      message: `${input.mode.toUpperCase()} on "${input.postTopic}" using ${input.meta.model} (${input.meta.usage.totalTokens} tokens)`,
      details,
    },
  });

  return {
    id: created.id,
    postId: input.postId,
    postTopic: input.postTopic,
    mode: input.mode,
    promptSummary: input.promptSummary,
    provider: input.meta.provider,
    requestedModel,
    actualModel: input.meta.model,
    attempts: input.meta.attempts,
    promptTokens: input.meta.usage.promptTokens,
    completionTokens: input.meta.usage.completionTokens,
    totalTokens: input.meta.usage.totalTokens,
    isEstimated: Boolean(input.meta.usage.isEstimated),
    latencyMs: input.meta.latencyMs,
    createdAt: created.createdAt.toISOString(),
  };
}

/** Extracts an AiPromptUsageRecord from an AutomationLog row when present. */
export function parseAiUsageFromLog(log: {
  id: string;
  entityId: string | null;
  details: unknown;
  createdAt: Date;
}): AiPromptUsageRecord | null {
  if (!log.details || typeof log.details !== "object") return null;
  const d = log.details as Record<string, unknown>;
  if (d.kind !== AI_USAGE_KIND) return null;

  const mode = String(d.mode || "rewrite") as EditorPromptMode;
  const provider = d.provider === "ollama" ? "ollama" : "openrouter";

  return {
    id: log.id,
    postId: String(d.postId || log.entityId || ""),
    postTopic: String(d.postTopic || ""),
    mode,
    promptSummary: String(d.promptSummary || mode),
    provider,
    requestedModel: String(d.requestedModel || d.actualModel || "auto"),
    actualModel: String(d.actualModel || "unknown"),
    attempts: Array.isArray(d.attempts) ? d.attempts.map(String) : [],
    promptTokens: Number(d.promptTokens || 0),
    completionTokens: Number(d.completionTokens || 0),
    totalTokens: Number(d.totalTokens || 0),
    isEstimated: Boolean(d.isEstimated),
    latencyMs: Number(d.latencyMs || 0),
    createdAt: log.createdAt.toISOString(),
  };
}

/** Computes aggregate token counts across prompt usage records. */
export function summarizeAiUsage(runs: AiPromptUsageRecord[]): AiUsageTotals {
  return runs.reduce<AiUsageTotals>(
    (acc, run) => ({
      promptTokens: acc.promptTokens + run.promptTokens,
      completionTokens: acc.completionTokens + run.completionTokens,
      totalTokens: acc.totalTokens + run.totalTokens,
      promptCount: acc.promptCount + 1,
    }),
    { promptTokens: 0, completionTokens: 0, totalTokens: 0, promptCount: 0 }
  );
}
