"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileText,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const router = useRouter();
  const { posts, activity, setActivePostId } = useAppStore();

  const totalGenerated = posts.length;
  const awaitingApproval = posts.filter(
    (p) => p.approvalStatus === "pending_review"
  ).length;
  const scheduledCount = posts.filter(
    (p) => p.publishingStatus === "scheduled"
  ).length;
  const publishedCount = posts.filter(
    (p) => p.publishingStatus === "published"
  ).length;
  const failedCount = posts.filter(
    (p) => p.publishingStatus === "failed"
  ).length;

  const upcomingPosts = posts.filter(
    (p) =>
      p.publishingStatus === "scheduled" ||
      p.approvalStatus === "pending_review"
  );

  const openPostInEditor = (postId: string) => {
    setActivePostId(postId);
    router.push("/editor");
  };

  const kpis = [
    {
      label: "Total Posts Generated",
      value: totalGenerated,
      icon: FileText,
      tone: "text-blue-600 bg-blue-50",
    },
    {
      label: "Awaiting Approval",
      value: awaitingApproval,
      icon: Clock3,
      tone: "text-amber-600 bg-amber-50",
    },
    {
      label: "Scheduled Posts",
      value: scheduledCount,
      icon: CalendarClock,
      tone: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Published",
      value: publishedCount,
      icon: CheckCircle2,
      tone: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Failed Attempts",
      value: failedCount,
      icon: AlertTriangle,
      tone: "text-rose-600 bg-rose-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Content Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Track generated LinkedIn drafts, approval queue, weekly schedule,
            and recent visuals.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/templates">
            <Button variant="outline" size="sm">
              Browse Templates
            </Button>
          </Link>
          <Link href="/create">
            <Button variant="primary" size="sm">
              <Sparkles className="h-4 w-4" />
              Create Content Brief
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {kpi.value}
                  </p>
                </div>
                <div className={`rounded-lg p-2.5 ${kpi.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upcoming Weekly Content */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming &amp; Pending Content</CardTitle>
              <CardDescription>
                Click any item to edit, attach assets, approve, or schedule.
              </CardDescription>
            </div>
            <Link href="/editor">
              <Button variant="ghost" size="sm">
                Open Editor <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingPosts.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No upcoming posts yet. Create a content brief to generate drafts.
              </p>
            ) : (
              upcomingPosts.map((post) => (
                <div
                  key={post.id}
                  onClick={() => openPostInEditor(post.id)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200/80 p-3.5 hover:border-blue-300 hover:bg-blue-50/30 transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {post.topic}
                      </span>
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
                      {post.publishingStatus === "scheduled" && (
                        <Badge variant="info">
                          Scheduled{" "}
                          {post.scheduledAt?.replace("T", " ").slice(0, 16)}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {post.hook}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="shrink-0">
                    Review
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Content Generation Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Generation Activity</CardTitle>
            <CardDescription>
              Latest content, approval, and publishing events.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {activity.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5"
              >
                <span
                  className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                    item.status === "success"
                      ? "bg-emerald-500"
                      : item.status === "error"
                        ? "bg-rose-500"
                        : item.status === "warning"
                          ? "bg-amber-500"
                          : "bg-blue-500"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {item.detail}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {item.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent AI-Generated Images */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent AI-Generated Images</CardTitle>
            <CardDescription>
              Preview visuals attached to your current post drafts (local
              mock previews in Goal 1; live image AI in Goal 4).
            </CardDescription>
          </div>
          <Link href="/images">
            <Button variant="ghost" size="sm">
              Image Studio <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {posts.slice(0, 4).map((post) => (
              <div
                key={post.image.id}
                onClick={() => openPostInEditor(post.id)}
                className="group rounded-lg border border-slate-200 overflow-hidden bg-white hover:border-blue-300 transition-colors cursor-pointer"
              >
                <div className="aspect-video bg-slate-900 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.image.previewUrl}
                    alt={post.topic}
                    className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {post.topic}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {post.image.format}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {post.image.style}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
