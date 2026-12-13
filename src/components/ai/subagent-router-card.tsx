"use client";

import React, { useEffect, useState } from "react";
import { Bot, Loader2, Play, RefreshCw, Sparkles } from "lucide-react";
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
import type {
  FreeModelInfo,
  SubagentProfile,
  SubagentRole,
} from "@/services/ai/base";

interface ModelsOverview {
  provider: string;
  openRouterConfigured: boolean;
  freeModels: FreeModelInfo[];
  subagents: SubagentProfile[];
}

interface TestResult {
  content: string;
  model: string;
  provider: string;
  subagentRole: SubagentRole;
  latencyMs: number;
  attempts: string[];
}

export function SubagentRouterCard() {
  const [overview, setOverview] = useState<ModelsOverview | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRole, setSelectedRole] =
    useState<SubagentRole>("content_writer");
  const [prompt, setPrompt] = useState(
    "Write a crisp 1-sentence LinkedIn hook about AI workflow automation."
  );
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/ai/models")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ModelsOverview | null) => {
        if (!cancelled && data) setOverview(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshCatalog = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/ai/models?refresh=true");
      if (res.ok) {
        const data = (await res.json()) as ModelsOverview;
        setOverview(data);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const runTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setTesting(true);
    setTestError(null);
    setTestResult(null);
    try {
      const res = await fetch("/api/ai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subagentRole: selectedRole, prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Test failed");
      }
      setTestResult(data.result as TestResult);
    } catch (err) {
      setTestError(err instanceof Error ? err.message : "Test failed");
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-blue-600" />
            OpenRouter Free Subagent Router
          </CardTitle>
          <CardDescription>
            Live `:free` model assignments per specialized AI subagent with
            automatic `openrouter/free` fallback.
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={overview?.openRouterConfigured ? "success" : "warning"}
          >
            {overview?.openRouterConfigured
              ? `${overview.freeModels.length} Free Models Ready`
              : "Key Not Detected"}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refreshCatalog()}
            disabled={refreshing}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh Catalog
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(overview?.subagents ?? []).map((sa) => (
            <div
              key={sa.role}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-900">
                  {sa.title}
                </p>
                <Badge variant="info" className="text-[10px]">
                  {sa.role}
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500">{sa.purpose}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {sa.recommendedModels.slice(0, 3).map((model) => (
                  <span
                    key={model}
                    className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-mono text-slate-700"
                  >
                    {model}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={runTest}
          className="rounded-lg border border-slate-200 bg-white p-4 space-y-3"
        >
          <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Live Subagent Test
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="subagentRole">Subagent Role</Label>
              <Select
                id="subagentRole"
                value={selectedRole}
                onChange={(e) =>
                  setSelectedRole(e.target.value as SubagentRole)
                }
              >
                <option value="content_writer">Content Writer</option>
                <option value="visual_designer">Visual Designer</option>
                <option value="pdf_architect">PDF Architect</option>
                <option value="quality_guard">Quality Guard</option>
              </Select>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="testPrompt">Test Prompt</Label>
              <Input
                id="testPrompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={testing}>
              {testing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Run Subagent Test
            </Button>
          </div>

          {testError && (
            <p className="rounded bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
              {testError}
            </p>
          )}

          {testResult && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-emerald-800 font-semibold">
                <span>Model used: {testResult.model}</span>
                <span>{testResult.latencyMs}ms</span>
              </div>
              <p className="text-slate-800 whitespace-pre-wrap">
                {testResult.content}
              </p>
              <p className="text-[11px] text-slate-500">
                Attempts: {testResult.attempts.join(" -> ")}
              </p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
