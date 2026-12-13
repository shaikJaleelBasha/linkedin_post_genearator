import { GoalStub } from "@/components/layout/goal-stub";

export default function ImageStudioPage() {
  return (
    <GoalStub
      title="Image Studio"
      goalNumber={4}
      description="Generate, brand, regenerate, and download LinkedIn-ready visuals."
      plannedFeatures={[
        "Synthesize visual prompts automatically from generated LinkedIn posts",
        "Support 1200x627 landscape, 1200x1200 square, and 1080x1350 portrait formats",
        "Apply consistent brand colors, typography overlays, and custom logos",
        "Save generated images to local /storage/images with one-click download",
      ]}
    />
  );
}
