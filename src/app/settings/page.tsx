"use client";

import React, { useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { BrandSettings } from "@/types/content";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form-controls";
import { SubagentRouterCard } from "@/components/ai/subagent-router-card";

function SettingsForm({
  initialSettings,
  onSave,
}: {
  initialSettings: BrandSettings;
  onSave: (patch: Partial<BrandSettings>) => Promise<void>;
}) {
  const [form, setForm] = useState(initialSettings);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="brandName">Brand / Author Name</Label>
        <Input
          id="brandName"
          value={form.brandName}
          onChange={(e) => setForm({ ...form, brandName: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="primaryColor">Primary Brand Color</Label>
          <div className="flex gap-2">
            <Input
              id="primaryColor"
              value={form.primaryColor}
              onChange={(e) =>
                setForm({ ...form, primaryColor: e.target.value })
              }
            />
            <input
              type="color"
              aria-label="Pick primary color"
              value={form.primaryColor}
              onChange={(e) =>
                setForm({ ...form, primaryColor: e.target.value })
              }
              className="h-9 w-12 rounded border border-slate-200 cursor-pointer"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="secondaryColor">Secondary Color</Label>
          <div className="flex gap-2">
            <Input
              id="secondaryColor"
              value={form.secondaryColor}
              onChange={(e) =>
                setForm({ ...form, secondaryColor: e.target.value })
              }
            />
            <input
              type="color"
              aria-label="Pick secondary color"
              value={form.secondaryColor}
              onChange={(e) =>
                setForm({ ...form, secondaryColor: e.target.value })
              }
              className="h-9 w-12 rounded border border-slate-200 cursor-pointer"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="defaultTone">Default Writing Tone</Label>
          <Input
            id="defaultTone"
            value={form.defaultTone}
            onChange={(e) => setForm({ ...form, defaultTone: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="defaultCta">Default CTA</Label>
          <Input
            id="defaultCta"
            value={form.defaultCta}
            onChange={(e) => setForm({ ...form, defaultCta: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.safeTestMode}
            onChange={(e) =>
              setForm({ ...form, safeTestMode: e.target.checked })
            }
            className="mt-1 h-4 w-4 rounded border-slate-300"
          />
          <div>
            <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Enable Safe Test Mode
            </p>
            <p className="text-xs text-slate-500">
              Dry-run publishing workflows without sending posts to live
              LinkedIn feeds.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.autoPublishEnabled}
            onChange={(e) =>
              setForm({ ...form, autoPublishEnabled: e.target.checked })
            }
            className="mt-1 h-4 w-4 rounded border-slate-300"
          />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Allow Auto-Publishing for Approved Posts
            </p>
            <p className="text-xs text-slate-500">
              Even when enabled, posts still require explicit user approval
              before scheduling.
            </p>
          </div>
        </label>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary">
          {saved ? (
            <>
              <Check className="h-4 w-4" /> Saved
            </>
          ) : (
            "Save Settings"
          )}
        </Button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings } = useAppStore();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Brand &amp; Safety Settings
        </h1>
        <p className="text-sm text-slate-500">
          Configure consistent brand styling and publishing safety controls
          stored in PostgreSQL.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Brand Defaults &amp; Publishing Guardrails</CardTitle>
          <CardDescription>
            Safe Test Mode prevents accidental live posts while developing
            locally.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm
            key={JSON.stringify(settings)}
            initialSettings={settings}
            onSave={updateSettings}
          />
        </CardContent>
      </Card>

      <SubagentRouterCard />
    </div>
  );
}
