"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Cpu,
  KeyRound,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import type {
  CatalogModelInfo,
  ProviderKeyInfo,
  SubagentProfile,
} from "@/services/ai/base";
import type { AiPromptUsageRecord, AiUsageTotals } from "@/types/content";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";

export interface EditorModelsOverview {
  provider: "openrouter" | "ollama";
  openRouterConfigured: boolean;
  keyInfo: ProviderKeyInfo;
  defaultModel: string;
  catalogError?: string | null;
  freeModels: CatalogModelInfo[];
  accessibleModels: CatalogModelInfo[];
  subagents: Array<SubagentProfile & { recommendedModels: string[] }>;
}

interface AiModelPanelProps {
  overview: EditorModelsOverview | null;
  loadingModels: boolean;
  onRefreshModels: () => void;
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  postRuns: AiPromptUsageRecord[];
  postTotals: AiUsageTotals;
  workspaceTotals: AiUsageTotals;
  activePostTopic: string;
  isRunningPrompt: boolean;
}

function formatContext(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1000) return `${Math.round(tokens / 1000)}k`;
  return String(tokens);
}

export function AiModelPanel({
  overview,
  loadingModels,
  onRefreshModels,
  selectedModel,
  onSelectModel,
  postRuns,
  postTotals,
  workspaceTotals,
  activePostTopic,
  isRunningPrompt,
}: AiModelPanelProps) {
  const [tierFilter, setTierFilter] = useState<"free" | "all">("free");
  const [searchQuery, setSearchQuery] = useState("");
  const [showHistory, setShowHistory] = useState(true);

  const accessibleModels = useMemo(
    () => overview?.accessibleModels ?? [],
    [overview]
  );

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accessibleModels.filter((m) => {
      if (tierFilter === "free" && !m.isFree) return false;
      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)
      );
    });
  }, [accessibleModels, tierFilter, searchQuery]);

  const freeCount = useMemo(
    () => accessibleModels.filter((m) => m.isFree).length,
    [accessibleModels]
  );

  const selectedModelMeta = useMemo(
    () => accessibleModels.find((m) => m.id === selectedModel) ?? null,
    [accessibleModels, selectedModel]
  );

  const latestRun = postRuns[0] ?? null;
  const recommendedWriterModels =
    overview?.subagents.find((s) => s.role === "content_writer")
      ?.recommendedModels ?? [];

  const providerLabel =
    overview?.provider === "ollama" ? "Ollama (Local)" : "OpenRouter API";
  const keyConnected =
    overview?.provider === "ollama"
      ? accessibleModels.length > 0
      : Boolean(overview?.keyInfo?.configured ?? overview?.openRouterConfigured);

  return (
    <Card className="border-slate-200/90">
      <CardHeader className="pb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Cpu className="h-4 w-4 text-blue-600" />
            AI Model Selection &amp; Token Telemetry
          </CardTitle>
          <CardDescription>
            Choose which model to access from your configured API key and track
            prompt/completion tokens per prompt.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={keyConnected ? "success" : "warning"}>
            <KeyRound className="mr-1 h-3 w-3" />
            {providerLabel}
            {overview?.keyInfo?.keyHint ? ` • ${overview.keyInfo.keyHint}` : ""}
          </Badge>
          {typeof overview?.keyInfo?.limitRemaining === "number" && (
            <Badge variant="outline">
              Credits left: ${overview.keyInfo.limitRemaining.toFixed(2)}
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefreshModels}
            disabled={loadingModels}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingModels ? "animate-spin" : ""}`}
            />
            Refresh Models
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Model Selector */}
          <div className="lg:col-span-6 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="editor-model-select" className="text-slate-800">
                Model from API Key ({accessibleModels.length} accessible •{" "}
                {freeCount} free)
              </Label>
              <div className="flex rounded-md bg-white border border-slate-200 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTierFilter("free")}
                  className={`rounded px-2 py-0.5 font-medium cursor-pointer transition-colors ${
                    tierFilter === "free"
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Free ({freeCount})
                </button>
                <button
                  type="button"
                  onClick={() => setTierFilter("all")}
                  className={`rounded px-2 py-0.5 font-medium cursor-pointer transition-colors ${
                    tierFilter === "all"
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All ({accessibleModels.length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="relative sm:col-span-1">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter models..."
                  className="pl-8 text-xs"
                  aria-label="Filter accessible models"
                />
              </div>
              <div className="sm:col-span-2">
                <Select
                  id="editor-model-select"
                  value={selectedModel}
                  onChange={(e) => onSelectModel(e.target.value)}
                  disabled={isRunningPrompt}
                  className="text-xs font-mono"
                >
                  <option value="">
                    Auto Router ({recommendedWriterModels[0] ?? overview?.defaultModel ?? "openrouter/free"})
                  </option>
                  {filteredModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.id} ({model.isFree ? "Free" : "Paid"} •{" "}
                      {formatContext(model.contextLength)} ctx)
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
              <span>
                <strong className="text-slate-800">Selected:</strong>{" "}
                <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200 text-slate-800">
                  {selectedModel || `auto -> ${recommendedWriterModels[0] ?? "openrouter/free"}`}
                </code>
              </span>
              {selectedModelMeta && (
                <Badge variant={selectedModelMeta.isFree ? "success" : "info"}>
                  {selectedModelMeta.isFree ? "Free tier" : "Paid / Credits"} •{" "}
                  {formatContext(selectedModelMeta.contextLength)} ctx
                </Badge>
              )}
              {overview?.catalogError && (
                <span className="text-amber-700">
                  Catalog unavailable: {overview.catalogError}
                </span>
              )}
            </div>
          </div>

          {/* Currently Accessed Model & Token Counters */}
          <div className="lg:col-span-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Accessed Model
              </p>
              <p
                className="text-xs font-mono font-semibold text-slate-900 truncate"
                title={latestRun?.actualModel || "Run a prompt to inspect"}
              >
                {latestRun ? latestRun.actualModel : "Not run yet"}
              </p>
              <p className="text-[11px] text-slate-500">
                {latestRun
                  ? `${latestRun.provider} • ${latestRun.latencyMs}ms`
                  : "Trigger Rewrite, Shorten, Expand, or a custom prompt"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Last Prompt Tokens
              </p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {latestRun ? latestRun.totalTokens.toLocaleString() : "0"}
                {latestRun?.isEstimated && (
                  <span className="ml-1 text-[10px] font-normal text-amber-600">
                    (est.)
                  </span>
                )}
              </p>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {latestRun
                  ? `${latestRun.promptTokens.toLocaleString()} in + ${latestRun.completionTokens.toLocaleString()} out`
                  : "0 in + 0 out"}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                Total Consumed
              </p>
              <p className="text-lg font-bold text-blue-950 tabular-nums">
                {postTotals.totalTokens.toLocaleString()}{" "}
                <span className="text-xs font-medium text-blue-700">
                  this post
                </span>
              </p>
              <p className="text-[11px] text-blue-700 tabular-nums">
                {postTotals.promptCount} prompt(s) • Workspace:{" "}
                {workspaceTotals.totalTokens.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Per-Prompt Token Log */}
        <div className="rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50/80 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Activity className="h-3.5 w-3.5 text-blue-600" />
              Token Consumption per Prompt — {activePostTopic} ({postRuns.length})
            </span>
            {showHistory ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {showHistory && (
            <div className="border-t border-slate-200">
              {postRuns.length === 0 ? (
                <div className="px-3.5 py-4 text-xs text-slate-500 flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                  No AI prompts have been run on this post yet. Click Rewrite,
                  Shorten, Expand, Regenerate Image, or submit a custom prompt
                  below to see live token usage.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Prompt</th>
                        <th className="px-3 py-2 font-semibold">
                          Model Accessed
                        </th>
                        <th className="px-3 py-2 font-semibold text-right">
                          Prompt Tokens
                        </th>
                        <th className="px-3 py-2 font-semibold text-right">
                          Completion Tokens
                        </th>
                        <th className="px-3 py-2 font-semibold text-right">
                          Total Tokens
                        </th>
                        <th className="px-3 py-2 font-semibold text-right">
                          Latency
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {postRuns.map((run) => (
                        <tr key={run.id} className="hover:bg-slate-50/60">
                          <td className="px-3 py-2 max-w-[260px]">
                            <div className="flex items-center gap-1.5">
                              <Badge variant="outline" className="text-[10px]">
                                {run.mode}
                              </Badge>
                              <span
                                className="truncate text-slate-700"
                                title={run.promptSummary}
                              >
                                {run.promptSummary}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px] text-slate-800">
                            <div>{run.actualModel}</div>
                            {run.requestedModel !== run.actualModel && (
                              <div className="text-[10px] text-slate-400">
                                requested: {run.requestedModel}
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-slate-600">
                            {run.promptTokens.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-slate-600">
                            {run.completionTokens.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums font-semibold text-slate-900">
                            {run.totalTokens.toLocaleString()}
                            {run.isEstimated ? " *" : ""}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-slate-500">
                            {run.latencyMs}ms
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
