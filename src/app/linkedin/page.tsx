import { GoalStub } from "@/components/layout/goal-stub";

export default function LinkedInIntegrationPage() {
  return (
    <GoalStub
      title="LinkedIn Integration"
      goalNumber={8}
      description="Official OAuth 2.0 authentication and LinkedIn publishing status."
      plannedFeatures={[
        "Official LinkedIn OAuth 2.0 connect & disconnect flow (zero password storage)",
        "AES/encrypted token persistence in PostgreSQL",
        "Retrieve authenticated member URN and publish text, image, and document posts",
      ]}
    />
  );
}
