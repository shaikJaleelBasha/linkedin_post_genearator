"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Wand2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";

function parseKeywords(raw: string): string[] {
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

export default function CreateContentPage() {
  const router = useRouter();
  const { templates, createBriefAndMockPosts, settings } = useAppStore();

  const [topic, setTopic] = useState("");
  const [primaryKeywords, setPrimaryKeywords] = useState("");
  const [secondaryKeywords, setSecondaryKeywords] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [industry, setIndustry] = useState("");
  const [objective, setObjective] = useState(
    "Generate engagement and establish thought leadership"
  );
  const [tone, setTone] = useState(settings.defaultTone);
  const [cta, setCta] = useState(settings.defaultCta);
  const [postCount, setPostCount] = useState(3);
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");

  const [submitting, setSubmitting] = useState(false);

  const selectedTemplate = templates.find((t) => t.id === templateId);

  const fillExample = () => {
    setTopic("Artificial Intelligence in Digital Marketing");
    setPrimaryKeywords("AI automation, digital marketing, marketing strategy");
    setSecondaryKeywords("Lead generation, workflow automation, productivity");
    setTargetAudience("Marketing professionals and business owners");
    setIndustry("B2B SaaS & Digital Marketing");
    setObjective("Generate engagement and establish thought leadership");
    setTone("Professional, educational, engaging");
    setCta("Download our workflow checklist or comment your biggest bottleneck.");
    setPostCount(3);
    setTemplateId(templates[0]?.id ?? "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || submitting) return;

    setSubmitting(true);
    try {
      await createBriefAndMockPosts({
        topic: topic.trim(),
        primaryKeywords: parseKeywords(primaryKeywords),
        secondaryKeywords: parseKeywords(secondaryKeywords),
        targetAudience: targetAudience.trim() || "Industry professionals",
        industry: industry.trim() || "Technology",
        objective: objective.trim(),
        tone: tone.trim(),
        cta: cta.trim(),
        postCount,
        templateId,
      });

      router.push("/editor");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Content Brief Generator
          </h1>
          <p className="text-sm text-slate-500">
            Define your topic, keywords, audience, and template to generate
            LinkedIn post drafts, image concepts, and PDF outlines.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fillExample}>
          <Wand2 className="h-4 w-4" />
          Fill Example Brief
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Brief Details</CardTitle>
            <CardDescription>
              In Goal 1, submitting creates interactive mock drafts locally so
              you can test the review workflow end-to-end.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="topic">Main Topic *</Label>
                <Input
                  id="topic"
                  required
                  placeholder="e.g., Artificial Intelligence in Digital Marketing"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="primaryKeywords">
                    Primary Keywords (comma-separated)
                  </Label>
                  <Input
                    id="primaryKeywords"
                    placeholder="AI automation, digital marketing, marketing strategy"
                    value={primaryKeywords}
                    onChange={(e) => setPrimaryKeywords(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="secondaryKeywords">
                    Secondary Keywords (comma-separated)
                  </Label>
                  <Input
                    id="secondaryKeywords"
                    placeholder="Lead generation, workflow automation, productivity"
                    value={secondaryKeywords}
                    onChange={(e) => setSecondaryKeywords(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="targetAudience">Target Audience</Label>
                  <Input
                    id="targetAudience"
                    placeholder="Marketing professionals and business owners"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    placeholder="B2B SaaS & Digital Marketing"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="objective">Content Objective</Label>
                  <Input
                    id="objective"
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tone">Preferred Writing Tone</Label>
                  <Input
                    id="tone"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="templateId">Content Template</Label>
                  <Select
                    id="templateId"
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                  >
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} ({tpl.category})
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="postCount">Number of Posts (1–5)</Label>
                  <Input
                    id="postCount"
                    type="number"
                    min={1}
                    max={5}
                    value={postCount}
                    onChange={(e) =>
                      setPostCount(Number(e.target.value) || 1)
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cta">Call to Action (CTA)</Label>
                <Textarea
                  id="cta"
                  rows={2}
                  value={cta}
                  onChange={(e) => setCta(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                >
                  <Sparkles className="h-4 w-4" />
                  {submitting
                    ? "Saving to PostgreSQL..."
                    : `Generate ${postCount} Post Draft${postCount > 1 ? "s" : ""}`}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Template Guidance Preview */}
        <Card className="h-fit">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Selected Template Rules</CardTitle>
              <Badge variant="info">
                {selectedTemplate?.isSystem ? "Preset" : "Custom"}
              </Badge>
            </div>
            <CardDescription>{selectedTemplate?.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {selectedTemplate && (
              <>
                <div>
                  <p className="font-semibold text-slate-700">Structure</p>
                  <p className="text-slate-600 mt-0.5">
                    {selectedTemplate.contentStructure}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">Hook Pattern</p>
                  <p className="text-slate-600 mt-0.5">
                    {selectedTemplate.hookStructure}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">
                    Keyword Placement
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {selectedTemplate.keywordPlacementRules}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">
                    Image &amp; Hashtags
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {selectedTemplate.imageRequirements} •{" "}
                    {selectedTemplate.hashtagRequirements}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
