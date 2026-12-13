import { GoalStub } from "@/components/layout/goal-stub";

export default function PublishingHistoryPage() {
  return (
    <GoalStub
      title="Publishing History"
      goalNumber={8}
      description="Audit every LinkedIn publishing attempt, URN, and Safe Test Mode run."
      plannedFeatures={[
        "Full audit log of published LinkedIn post URNs, timestamps, and payloads",
        "Clear visibility into Safe Test Mode dry-runs vs live LinkedIn API responses",
        "One-click manual retry for failed publishing jobs",
      ]}
    />
  );
}
