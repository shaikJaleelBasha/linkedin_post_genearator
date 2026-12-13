"use client";

import React, { useState } from "react";
import { Copy, Edit3, Plus, Search } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { ContentTemplate } from "@/types/content";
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

type EditableTemplate = Omit<ContentTemplate, "id" | "updatedAt" | "isSystem"> & {
  id?: string;
};

const EMPTY_TEMPLATE: EditableTemplate = {
  name: "",
  category: "Custom template",
  contentStructure: "Hook -> Insight -> Example -> CTA",
  writingInstructions: "",
  keywordPlacementRules: "",
  hookStructure: "",
  ctaInstructions: "",
  imageRequirements: "1200x627 clean branded visual",
  hashtagRequirements: "3-5 relevant industry hashtags",
};

export default function TemplatesPage() {
  const { templates, saveTemplate, duplicateTemplate } = useAppStore();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<EditableTemplate | null>(null);

  const filtered = templates.filter(
    (t) =>
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    await saveTemplate(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Content Template Library
          </h1>
          <p className="text-sm text-slate-500">
            12 built-in LinkedIn frameworks plus your custom reusable templates.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setEditing({ ...EMPTY_TEMPLATE })}
        >
          <Plus className="h-4 w-4" />
          New Template
        </Button>
      </div>

      {/* Create / Edit Panel */}
      {editing && (
        <Card className="border-blue-200 bg-blue-50/20">
          <CardHeader>
            <CardTitle>
              {editing.id ? `Edit Template: ${editing.name}` : "Create Custom Template"}
            </CardTitle>
            <CardDescription>
              Define structural, hook, keyword, image, and hashtag rules used by
              the AI generator.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Template Name *</Label>
                  <Input
                    required
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    placeholder="e.g., SaaS Launch Teardown"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Input
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Content Structure</Label>
                  <Textarea
                    rows={2}
                    value={editing.contentStructure}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        contentStructure: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Writing Instructions</Label>
                  <Textarea
                    rows={2}
                    value={editing.writingInstructions}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        writingInstructions: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Hook Structure</Label>
                  <Input
                    value={editing.hookStructure}
                    onChange={(e) =>
                      setEditing({ ...editing, hookStructure: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Keyword Placement Rules</Label>
                  <Input
                    value={editing.keywordPlacementRules}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        keywordPlacementRules: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>CTA Instructions</Label>
                  <Input
                    value={editing.ctaInstructions}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        ctaInstructions: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Image Requirements</Label>
                  <Input
                    value={editing.imageRequirements}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        imageRequirements: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Hashtag Requirements</Label>
                  <Input
                    value={editing.hashtagRequirements}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        hashtagRequirements: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save Template
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <Input
          className="pl-9"
          placeholder="Search templates..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tpl) => (
          <Card key={tpl.id} className="flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{tpl.name}</CardTitle>
                <Badge variant={tpl.isSystem ? "secondary" : "info"}>
                  {tpl.isSystem ? "System" : "Custom"}
                </Badge>
              </div>
              <CardDescription>{tpl.contentStructure}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Hook:</span>{" "}
                {tpl.hookStructure}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Keywords:</span>{" "}
                {tpl.keywordPlacementRules}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Visual:</span>{" "}
                {tpl.imageRequirements}
              </p>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setEditing({ ...tpl })}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => duplicateTemplate(tpl.id)}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
