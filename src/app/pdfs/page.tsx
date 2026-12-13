import { GoalStub } from "@/components/layout/goal-stub";

export default function PdfStudioPage() {
  return (
    <GoalStub
      title="PDF Studio"
      goalNumber={5}
      description="Create interactive guides, reports, checklists, and LinkedIn carousel PDFs."
      plannedFeatures={[
        "HTML/CSS templates rendered to crisp multi-page PDFs with cover & table of contents",
        "Clickable CTA links, internal section anchors, page numbers, and branded footers",
        "Live in-browser PDF.js preview before downloading or attaching to a LinkedIn post",
        "Support for Guides, Reports, Checklists, Whitepapers, Case Studies, and Carousels",
      ]}
    />
  );
}
