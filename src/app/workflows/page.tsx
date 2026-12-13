import { GoalStub } from "@/components/layout/goal-stub";

export default function AutomationWorkflowsPage() {
  return (
    <GoalStub
      title="Automation Workflows (n8n)"
      goalNumber={6}
      description="Monitor and trigger modular local n8n workflows."
      plannedFeatures={[
        "Workflow A (Goal 6): Weekly / Webhook-triggered Content, Image, and PDF generation",
        "Workflow B (Goal 9): Content approval verification and asset checks",
        "Workflow C (Goal 9): Scheduled LinkedIn publishing with duplicate prevention",
        "Workflow D (Goal 9): Publishing failure monitoring, alerts, and manual retry",
      ]}
    />
  );
}
