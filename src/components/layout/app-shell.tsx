"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Database,
  FileCheck2,
  FileText,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  PenSquare,
  RefreshCw,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AuthGateCard } from "@/components/auth/auth-panel";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  goalBadge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Create Content", href: "/create", icon: Sparkles },
  { label: "Content Editor", href: "/editor", icon: PenSquare },
  { label: "Template Library", href: "/templates", icon: Layers },
  { label: "Image Studio", href: "/images", icon: ImageIcon, goalBadge: "G4" },
  { label: "PDF Studio", href: "/pdfs", icon: FileText, goalBadge: "G5" },
  { label: "Content Calendar", href: "/calendar", icon: Calendar, goalBadge: "G7" },
  { label: "Publishing History", href: "/history", icon: History, goalBadge: "G8" },
  { label: "Automation Workflows", href: "/workflows", icon: Workflow, goalBadge: "G6/9" },
  { label: "LinkedIn Integration", href: "/linkedin", icon: Share2, goalBadge: "G8" },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    user,
    authChecked,
    loadingData,
    apiError,
    posts,
    settings,
    refreshAll,
    logout,
  } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingCount = posts.filter(
    (p) => p.approvalStatus === "pending_review"
  ).length;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80 px-3 py-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <FileCheck2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-900">
                LinkedIn Studio
              </p>
              <p className="text-[11px] text-slate-500">Goal 2 • PostgreSQL</p>
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden rounded-md p-1 text-slate-500 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-blue-600" : "text-slate-400"
                    )}
                  />
                  {item.label}
                </span>

                {item.href === "/editor" && pendingCount > 0 ? (
                  <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
                    {pendingCount}
                  </Badge>
                ) : item.goalBadge ? (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                    {item.goalBadge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-slate-100 pt-3 px-1">
        <div className="rounded-lg bg-slate-50 p-3 border border-slate-200/70 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            {settings.safeTestMode ? "Safe Test Mode ON" : "Live Mode Armed"}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            {user
              ? `Signed in as ${user.fullName}`
              : "Not signed in to PostgreSQL API"}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <a
            href="/api/docs"
            target="_blank"
            rel="noreferrer"
            className="flex-1"
          >
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-xs text-slate-600"
            >
              <BookOpen className="h-3.5 w-3.5" />
              API Docs
            </Button>
          </a>
          {user && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-slate-500"
              onClick={() => void logout()}
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50/70">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-full h-full">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden rounded-md p-1.5 text-slate-600 hover:bg-slate-100"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-800">
                {settings.brandName}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Database className="h-3.5 w-3.5 text-emerald-600" />
                Prisma + PostgreSQL
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void refreshAll()}
                disabled={loadingData}
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", loadingData && "animate-spin")}
                />
                Sync
              </Button>
            )}
            <Badge variant={settings.safeTestMode ? "success" : "warning"}>
              {settings.safeTestMode ? "Safe Test Mode" : "Live Publishing"}
            </Badge>
            <Link href="/create">
              <Button variant="primary" size="sm">
                <Sparkles className="h-3.5 w-3.5" />
                New Brief
              </Button>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {apiError && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
              API Error: {apiError}
            </div>
          )}

          {!authChecked ? (
            <div className="py-20 text-center text-sm text-slate-500">
              Checking local session...
            </div>
          ) : !user ? (
            <AuthGateCard />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
