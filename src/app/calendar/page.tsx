import { GoalStub } from "@/components/layout/goal-stub";

export default function CalendarPage() {
  return (
    <GoalStub
      title="Weekly Content Calendar"
      goalNumber={7}
      description="Plan recurring weekly publishing slots and manage scheduled posts."
      plannedFeatures={[
        "Configure weekly publishing days and times (e.g., Mon Educational, Wed Insights, Fri PDF)",
        "Assign approved posts to calendar slots and reschedule with one click",
        "Pause or resume automated weekly publishing globally",
      ]}
    />
  );
}
