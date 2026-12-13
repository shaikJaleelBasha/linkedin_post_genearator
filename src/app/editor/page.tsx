"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import type {
  AiPromptUsageRecord,
  AiUsageTotals,
  EditorPromptMode,
} from "@/types/content";
import {
  AiModelPanel,
  type EditorModelsOverview,
} from "@/components/editor/ai-model-panel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-controls";

const SELECTED_MODEL_STORAGE_KEY = "linkedin_studio_editor_model";

function sumUsage(runs: AiPromptUsageRecord[]): AiUsageTotals {
  return runs.reduce<AiUsageTotals>(
    (acc, r) => ({
      promptTokens: acc.promptTokens + r.promptTokens,
      completionTokens: acc.completionTokens + r.completionTokens,
      totalTokens: acc.totalTokens + r.totalTokens,
      promptCount: acc.promptCount + 1,
    }),
    { promptTokens: 0, completionTokens: 0, totalTokens: 0, promptCount: 0 }
  );
}

export default function EditorPage() {
  const {
    posts,
    activePostId,
    setActivePostId,
    updatePost,
    regeneratePostMock,
    approvePost,
    rejectPost,
    schedulePost,
    settings,
  } = useAppStore();

  const post = posts.find((p) => p.id === activePostId) ?? posts[0];
  const [scheduleInput, setScheduleInput] = useState(
    post?.scheduledAt ?? "2026-12-16T09:00"
  );
  const [previewTab, setPreviewTab] = useState<"linkedin" | "image" | "pdf">(
    "linkedin"
  );

  const [modelsOverview, setModelsOverview] =
    useState<EditorModelsOverview | null>(null);
  const [loadingModels, setLoadingModels] = useState(true);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [usageRuns, setUsageRuns] = useState<AiPromptUsageRecord[]>([]);
  const [customPrompt, setCustomPrompt] = useState("");
  const [runningMode, setRunningMode] = useState<EditorPromptMode | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    try {
      if (modelId) {
        localStorage.setItem(SELECTED_MODEL_STORAGE_KEY, modelId);
      } else {
        localStorage.removeItem(SELECTED_MODEL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  };

  const refreshModels = useCallback(async () => {
    setLoadingModels(true);
    try {
      const res = await fetch("/api/ai/models?refresh=true");
      if (res.ok) {
        const data = (await res.json()) as EditorModelsOverview;
        setModelsOverview(data);
      }
    } finally {
      setLoadingModels(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetch("/api/ai/models").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/ai/usage").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([modelsData, usageData]) => {
        if (cancelled) return;
        if (modelsData) {
          setModelsOverview(modelsData as EditorModelsOverview);
        }
        if (usageData && Array.isArray(usageData.runs)) {
          setUsageRuns(usageData.runs as AiPromptUsageRecord[]);
        }
        try {
          const saved = localStorage.getItem(SELECTED_MODEL_STORAGE_KEY);
          if (saved) setSelectedModel(saved);
        } catch {
          // Ignore storage access errors
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingModels(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const postRuns = useMemo(
    () => (post ? usageRuns.filter((r) => r.postId === post.id) : []),
    [usageRuns, post]
  );
  const postTotals = useMemo(() => sumUsage(postRuns), [postRuns]);
  const workspaceTotals = useMemo(() => sumUsage(usageRuns), [usageRuns]);
  const latestRun = postRuns[0] ?? null;

  if (!post) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No posts available</CardTitle>
          <CardDescription>
            Create a Content Brief first to generate drafts for review.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const runPromptAction = async (
    mode: EditorPromptMode,
    promptText?: string
  ) => {
    if (runningMode) return;
    setRunningMode(mode);
    setAiError(null);
    try {
      const usage = await regeneratePostMock(post.id, mode, {
        modelOverride: selectedModel || undefined,
        prompt: promptText,
      });
      if (usage) {
        setUsageRuns((prev) => [usage, ...prev.filter((r) => r.id !== usage.id)]);
      }
      if (mode === "custom") {
        setCustomPrompt("");
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Failed to run AI prompt"
      );
    } finally {
      setRunningMode(null);
    }
  };

  const handleCustomPromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customPrompt.trim();
    if (!trimmed) return;
    void runPromptAction("custom", trimmed);
  };

  const downloadMockPdfSummary = () => {
    const content = [
      `TITLE: ${post.pdf.title}`,
      `TYPE: ${post.pdf.documentType}`,
      `PAGES: ${post.pdf.pageCount}`,
      `CTA: ${post.pdf.ctaLabel} (${post.pdf.ctaUrl})`,
      "",
      "SECTIONS:",
      ...post.pdf.sections.map((s, i) => `${i + 1}. ${s}`),
      "",
      "Note: Real interactive Chromium/PDF.js rendering is built in Goal 5.",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${post.id}-pdf-outline.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Content Editor &amp; Approval
          </h1>
          <p className="text-sm text-slate-500">
            Edit copy, select your AI model, monitor per-prompt token usage, and
            explicitly approve before scheduling.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {latestRun && (
            <Badge variant="outline" className="font-mono text-[11px]">
              Model: {latestRun.actualModel} •{" "}
              {latestRun.totalTokens.toLocaleString()} tok
            </Badge>
          )}
          <Badge variant="info">Readability {post.readabilityScore}/100</Badge>
          <Badge variant="secondary">
            Keyword Match {post.keywordMatchScore}%
          </Badge>
          <Badge
            variant={
              post.approvalStatus === "approved"
                ? "success"
                : post.approvalStatus === "rejected"
                  ? "destructive"
                  : "warning"
            }
          >
            {post.approvalStatus.replace("_", " ")}
          </Badge>
        </div>
      </div>

      {/* Post Switcher Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {posts.map((item) => {
          const isSelected = item.id === post.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePostId(item.id);
                setScheduleInput(item.scheduledAt ?? "2026-12-16T09:00");
                setAiError(null);
              }}
              className={`shrink-0 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                isSelected
                  ? "border-blue-600 bg-blue-50/70"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <p className="text-xs font-semibold text-slate-900 max-w-[200px] truncate">
                {item.topic}
              </p>
              <p className="text-[11px] text-slate-500 capitalize">
                {item.approvalStatus.replace("_", " ")} •{" "}
                {item.publishingStatus}
              </p>
            </button>
          );
        })}
      </div>

      {/* AI Model Selector & Token Consumption Console */}
      <AiModelPanel
        overview={modelsOverview}
        loadingModels={loadingModels}
        onRefreshModels={() => void refreshModels()}
        selectedModel={selectedModel}
        onSelectModel={handleSelectModel}
        postRuns={postRuns}
        postTotals={postTotals}
        workspaceTotals={workspaceTotals}
        activePostTopic={post.topic}
        isRunningPrompt={runningMode !== null}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Editor Form */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
            <div>
              <CardTitle>Post Copy &amp; Controls</CardTitle>
              <CardDescription>Topic: {post.topic}</CardDescription>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                disabled={runningMode !== null}
                onClick={() => void runPromptAction("rewrite")}
              >
                {runningMode === "rewrite" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Rewrite
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={runningMode !== null}
                onClick={() => void runPromptAction("shorten")}
              >
                {runningMode === "shorten" && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Shorten
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={runningMode !== null}
                onClick={() => void runPromptAction("expand")}
              >
                {runningMode === "expand" && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Expand
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Custom AI Prompt Bar */}
            <form
              onSubmit={handleCustomPromptSubmit}
              className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="custom-ai-prompt"
                  className="flex items-center gap-1.5 text-blue-900"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  Custom AI Prompt
                </Label>
                <span className="text-[11px] font-mono text-blue-700 truncate max-w-[260px]">
                  {selectedModel || "Auto Router"}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  id="custom-ai-prompt"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  disabled={runningMode !== null}
                  placeholder="e.g., Make the hook a bold question and add 3 numbered takeaways..."
                  className="bg-white"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={runningMode !== null || !customPrompt.trim()}
                  className="shrink-0"
                >
                  {runningMode === "custom" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Run Prompt
                </Button>
              </div>
            </form>

            {aiError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{aiError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="hook">Opening Hook</Label>
              <Textarea
                id="hook"
                rows={2}
                value={post.hook}
                onChange={(e) => updatePost(post.id, { hook: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="body">Main Post Content</Label>
              <Textarea
                id="body"
                rows={9}
                value={post.body}
                onChange={(e) => updatePost(post.id, { body: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cta">Call to Action</Label>
                <Input
                  id="cta"
                  value={post.cta}
                  onChange={(e) => updatePost(post.id, { cta: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hashtags">Hashtags (space-separated)</Label>
                <Input
                  id="hashtags"
                  value={post.hashtags.join(" ")}
                  onChange={(e) =>
                    updatePost(post.id, {
                      hashtags: e.target.value
                        .split(/\s+/)
                        .map((h) => h.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </div>

            {/* Approval & Schedule Bar */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => approvePost(post.id)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Post
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => rejectPost(post.id)}
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={runningMode !== null}
                  onClick={() => void runPromptAction("image")}
                >
                  {runningMode === "image" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImageIcon className="h-4 w-4" />
                  )}
                  Regenerate Image
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadMockPdfSummary}
                >
                  <Download className="h-4 w-4" />
                  Download PDF Outline
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-200/80">
                <Label htmlFor="scheduleAt" className="shrink-0">
                  Schedule Date/Time:
                </Label>
                <Input
                  id="scheduleAt"
                  type="datetime-local"
                  value={scheduleInput}
                  onChange={(e) => setScheduleInput(e.target.value)}
                  className="sm:max-w-[230px]"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => schedulePost(post.id, scheduleInput)}
                >
                  <CalendarClock className="h-4 w-4" />
                  Approve &amp; Schedule
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: Multi-Tab Live Preview */}
        <Card className="lg:col-span-5 h-fit">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>Live Preview</CardTitle>
              <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
                {(["linkedin", "image", "pdf"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPreviewTab(tab)}
                    className={`rounded-md px-2.5 py-1 font-medium capitalize cursor-pointer transition-colors ${
                      previewTab === tab
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {tab === "linkedin"
                      ? "LinkedIn"
                      : tab === "image"
                        ? "Image"
                        : "PDF"}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {previewTab === "linkedin" && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-sm">
                    {settings.brandName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {settings.brandName}
                    </p>
                    <p className="text-xs text-slate-500">
                      Thought Leadership •{" "}
                      {post.scheduledAt
                        ? `Scheduled ${post.scheduledAt.replace("T", " ")}`
                        : "Draft Preview"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                  <p className="font-semibold text-slate-950">{post.hook}</p>
                  <p>{post.body}</p>
                  <p className="font-medium text-slate-900">{post.cta}</p>
                  <p className="text-blue-600 text-xs font-medium">
                    {post.hashtags.join(" ")}
                  </p>
                </div>

                <div className="overflow-hidden rounded-lg border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.image.previewUrl}
                    alt={post.topic}
                    className="w-full object-cover"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5" /> Like • Comment • Repost
                  </span>
                  <span className="flex items-center gap-1 text-blue-600 font-medium">
                    <FileText className="h-3.5 w-3.5" />
                    {post.pdf.pageCount}-page PDF attached
                  </span>
                </div>
              </div>
            )}

            {previewTab === "image" && (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.image.previewUrl}
                    alt={post.topic}
                    className="w-full object-contain"
                  />
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-xs space-y-1 border border-slate-200">
                  <p>
                    <span className="font-semibold text-slate-800">
                      Format:
                    </span>{" "}
                    {post.image.format}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Style:</span>{" "}
                    {post.image.style}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Prompt:
                    </span>{" "}
                    {post.image.prompt}
                  </p>
                </div>
              </div>
            )}

            {previewTab === "pdf" && (
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="info">{post.pdf.documentType}</Badge>
                    <span className="text-xs text-slate-500">
                      {post.pdf.pageCount} pages
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {post.pdf.title}
                  </h4>
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700">
                      Table of Contents
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {post.pdf.sections.map((sec, idx) => (
                        <li
                          key={sec}
                          className="flex items-center justify-between rounded bg-white px-2.5 py-1.5 border border-slate-200/70"
                        >
                          <span>
                            {idx + 1}. {sec}
                          </span>
                          <span className="text-slate-400">p.{idx + 1}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg bg-blue-600 text-white px-3 py-2 text-xs font-medium flex items-center justify-between">
                    <span>CTA Link: {post.pdf.ctaLabel}</span>
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  Live HTML/CSS to PDF rendering with PDF.js preview is wired in
                  Goal 5.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
