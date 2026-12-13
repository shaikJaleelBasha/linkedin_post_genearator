import React from "react";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface GoalStubProps {
  title: string;
  goalNumber: number;
  description: string;
  plannedFeatures: string[];
}

export function GoalStub({
  title,
  goalNumber,
  description,
  plannedFeatures,
}: GoalStubProps) {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <Badge variant="info">Goal {goalNumber}</Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">{description}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="h-4 w-4 text-blue-600" />
            Planned in Goal {goalNumber}
          </CardTitle>
          <CardDescription>
            This workspace is intentionally stubbed during Goal 1 so you can
            explore the navigation shell while we build each capability step by
            step.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm text-slate-700">
            {plannedFeatures.map((feat) => (
              <li
                key={feat}
                className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                {feat}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 pt-2">
            <Link href="/editor">
              <Button variant="outline" size="sm">
                Back to Content Editor
              </Button>
            </Link>
            <Link href="/create">
              <Button variant="primary" size="sm">
                Create Brief <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
