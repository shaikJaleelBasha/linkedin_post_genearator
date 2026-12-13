import type {
  ActivityEvent,
  BrandSettings,
  ContentBrief,
  ContentTemplate,
  GeneratedPost,
} from "@/types/content";

/** Generates a crisp inline SVG data URI so Goal 1 image previews work offline. */
export function buildMockGraphicUrl(
  title: string,
  subtitle: string,
  accent: string,
  aspect: "1200x627" | "1200x1200" | "1080x1350"
): string {
  const dimensions =
    aspect === "1200x627"
      ? { w: 1200, h: 627 }
      : aspect === "1200x1200"
        ? { w: 1200, h: 1200 }
        : { w: 1080, h: 1350 };

  const safeTitle = title.replace(/[<>&"]/g, "");
  const safeSub = subtitle.replace(/[<>&"]/g, "");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${dimensions.w}" height="${dimensions.h}" viewBox="0 0 ${dimensions.w} ${dimensions.h}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)"/>
    <circle cx="${dimensions.w - 140}" cy="140" r="220" fill="#ffffff" fill-opacity="0.06"/>
    <circle cx="140" cy="${dimensions.h - 100}" r="180" fill="#ffffff" fill-opacity="0.05"/>
    <rect x="72" y="72" width="190" height="38" rx="19" fill="#ffffff" fill-opacity="0.14"/>
    <text x="96" y="97" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" fill="#e2e8f0">LINKEDIN STUDIO</text>
    <text x="72" y="${Math.round(dimensions.h * 0.45)}" font-family="system-ui, -apple-system, sans-serif" font-size="52" font-weight="700" fill="#ffffff">${safeTitle.slice(0, 34)}</text>
    <text x="72" y="${Math.round(dimensions.h * 0.45) + 64}" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="400" fill="#cbd5e1">${safeSub.slice(0, 56)}</text>
    <text x="72" y="${dimensions.h - 68}" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="500" fill="#94a3b8">${aspect} • Branded Visual Preview</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_TEMPLATES: ContentTemplate[] = [
  {
    id: "tpl-educational",
    name: "Educational LinkedIn Post",
    category: "Educational LinkedIn post",
    isSystem: true,
    contentStructure: "Hook -> Context -> 3 Actionable Takeaways -> Summary -> CTA",
    writingInstructions: "Explain complex concepts clearly using plain language and short paragraphs.",
    keywordPlacementRules: "Place primary keyword in the hook and at least one takeaway.",
    hookStructure: "Surprising statistic or counter-intuitive truth in <= 15 words.",
    ctaInstructions: "Ask readers which takeaway they will apply first.",
    imageRequirements: "1200x627 clean diagram or framework summary card.",
    hashtagRequirements: "3-5 niche hashtags mixing broad and specific terms.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-insights",
    name: "Industry Insights",
    category: "Industry insights",
    isSystem: true,
    contentStructure: "Shift Observation -> Data Point -> Strategic Implication -> CTA",
    writingInstructions: "Interpret market changes with an analytical, operator-first voice.",
    keywordPlacementRules: "Weave primary and secondary keywords naturally in the middle body.",
    hookStructure: "Bold observation about what changed in the last 6 months.",
    ctaInstructions: "Invite peers to share whether they see the same shift.",
    imageRequirements: "1200x627 minimalist chart or trend comparison graphic.",
    hashtagRequirements: "3 industry-specific tags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-problem-solution",
    name: "Problem & Solution",
    category: "Problem and solution",
    isSystem: true,
    contentStructure: "Pain Point -> Cost of Inaction -> Root Cause -> Practical Fix -> CTA",
    writingInstructions: "Empathize with the daily bottleneck before presenting a concrete workflow.",
    keywordPlacementRules: "Include primary keyword in the pain point and the solution step.",
    hookStructure: "Name a frustrating bottleneck your audience experienced this week.",
    ctaInstructions: "Offer a checklist or invite DMs/comments for the framework.",
    imageRequirements: "1200x1200 before-vs-after split visual.",
    hashtagRequirements: "3-4 problem/domain tags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-storytelling",
    name: "Storytelling Post",
    category: "Storytelling post",
    isSystem: true,
    contentStructure: "Specific Moment -> Tension -> Turning Point -> Lesson Learned -> CTA",
    writingInstructions: "Write in first person with concrete sensory details; avoid clichés.",
    keywordPlacementRules: "Keep keywords subtle—anchor them in the lesson learned.",
    hookStructure: "Start mid-action with a candid mistake or milestone.",
    ctaInstructions: "Ask if others have faced a similar turning point.",
    imageRequirements: "1080x1350 quote card or authentic workspace illustration.",
    hashtagRequirements: "2-3 focused hashtags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-step-by-step",
    name: "Step-by-Step Guide",
    category: "Step-by-step guide",
    isSystem: true,
    contentStructure: "Outcome Promise -> Numbered Steps (1-5) -> Common Pitfall -> CTA",
    writingInstructions: "Keep each step to 1-2 crisp sentences starting with a verb.",
    keywordPlacementRules: "Embed primary keyword in intro and step 1.",
    hookStructure: "How to achieve [outcome] in [timeframe] without [common pain].",
    ctaInstructions: "Suggest saving the post for their next sprint.",
    imageRequirements: "1080x1350 numbered roadmap infographic.",
    hashtagRequirements: "3-5 tactical hashtags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-listicle",
    name: "Listicle Post",
    category: "Listicle post",
    isSystem: true,
    contentStructure: "Curated Intro -> 5-7 Scannable Bullets -> Bonus Tip -> CTA",
    writingInstructions: "Ensure every bullet delivers standalone value rather than filler.",
    keywordPlacementRules: "Include keywords across bullet headers.",
    hookStructure: "X underrated [tools/habits/lessons] for [target audience].",
    ctaInstructions: "Ask which item readers would add to the list.",
    imageRequirements: "1200x1200 clean checklist graphic.",
    hashtagRequirements: "3-4 relevant tags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-case-study",
    name: "Case Study",
    category: "Case study",
    isSystem: true,
    contentStructure: "Client Context -> Baseline Metric -> Execution -> Result -> Key Takeaway",
    writingInstructions: "Highlight exact actions taken and realistic metrics.",
    keywordPlacementRules: "Pair primary keyword with the execution strategy.",
    hookStructure: "How [team/client] moved [metric] from X to Y in Z weeks.",
    ctaInstructions: "Link to full PDF case study or ask if they want the breakdown.",
    imageRequirements: "1200x627 metric highlight banner.",
    hashtagRequirements: "3 domain + growth tags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-trends",
    name: "Industry Trends",
    category: "Industry trends",
    isSystem: true,
    contentStructure: "Macro Signal -> 3 Emerging Patterns -> What to Ignore -> CTA",
    writingInstructions: "Separate signal from hype with grounded examples.",
    keywordPlacementRules: "Use primary keyword in macro signal; secondary in patterns.",
    hookStructure: "Everyone is talking about X, but the real shift in 2027 is Y.",
    ctaInstructions: "Ask which trend is already changing their roadmap.",
    imageRequirements: "1200x627 modern editorial trend graphic.",
    hashtagRequirements: "3-5 forward-looking hashtags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-personal-branding",
    name: "Personal Branding",
    category: "Personal branding",
    isSystem: true,
    contentStructure: "Core Belief -> Personal Proof -> Practical Principle -> CTA",
    writingInstructions: "Sound conversational, opinionated, and grounded in lived experience.",
    keywordPlacementRules: "Include topic keywords naturally in the principle section.",
    hookStructure: "An unpopular opinion I still stand behind after X years:",
    ctaInstructions: "Invite respectful debate in the comments.",
    imageRequirements: "1080x1350 branded portrait/editorial card.",
    hashtagRequirements: "2-3 personal & industry tags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-thought-leadership",
    name: "Thought Leadership",
    category: "Thought leadership",
    isSystem: true,
    contentStructure: "Conventional Wisdom -> Why It Breaks -> New Mental Model -> CTA",
    writingInstructions: "Challenge assumptions respectfully with clear reasoning.",
    keywordPlacementRules: "Anchor primary keyword inside the new mental model.",
    hookStructure: "Most teams optimize for X. The best teams optimize for Y.",
    ctaInstructions: "Ask leaders how they measure success here.",
    imageRequirements: "1200x627 high-contrast conceptual diagram.",
    hashtagRequirements: "3 executive/strategy tags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-carousel",
    name: "Carousel Post (PDF Deck)",
    category: "Carousel post",
    isSystem: true,
    contentStructure: "Slide 1 Cover -> Slide 2 Problem -> Slides 3-7 Framework -> Final CTA Slide",
    writingInstructions: "Write ultra-concise post caption that teases the multi-slide PDF deck.",
    keywordPlacementRules: "Include primary keyword on Slide 1 title and caption hook.",
    hookStructure: "Save this 7-slide playbook for [topic].",
    ctaInstructions: "Swipe through and download the interactive PDF below.",
    imageRequirements: "1080x1350 carousel cover + PDF deck.",
    hashtagRequirements: "3-5 tags including #Playbook or domain tag.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "tpl-promotional",
    name: "Promotional Post",
    category: "Promotional post",
    isSystem: true,
    contentStructure: "Audience Pain -> What We Built -> 3 Concrete Outcomes -> Clear Offer CTA",
    writingInstructions: "Lead with value and proof—never sound like a cold ad.",
    keywordPlacementRules: "Place primary keyword in the value proposition.",
    hookStructure: "We spent 6 months solving [pain] so your team doesn't have to.",
    ctaInstructions: "Direct link to guide, demo, or waitlist.",
    imageRequirements: "1200x627 clean product/feature showcase card.",
    hashtagRequirements: "2-3 relevant category tags.",
    updatedAt: "2026-12-10T09:00:00Z",
  },
];

export const INITIAL_BRIEFS: ContentBrief[] = [
  {
    id: "brief-1",
    topic: "Artificial Intelligence in Digital Marketing",
    primaryKeywords: ["AI automation", "digital marketing", "marketing strategy"],
    secondaryKeywords: ["Lead generation", "workflow automation", "productivity"],
    targetAudience: "Marketing professionals and business owners",
    industry: "B2B SaaS & Digital Marketing",
    objective: "Generate engagement and establish thought leadership",
    tone: "Professional, educational, engaging",
    cta: "Download our 2027 AI Marketing Workflow Guide or comment your favorite workflow.",
    postCount: 3,
    templateId: "tpl-educational",
    createdAt: "2026-12-11T10:15:00Z",
  },
];

export const INITIAL_POSTS: GeneratedPost[] = [
  {
    id: "post-101",
    briefId: "brief-1",
    templateId: "tpl-educational",
    topic: "Artificial Intelligence in Digital Marketing",
    keywords: ["AI automation", "digital marketing", "marketing strategy"],
    hook: "Most marketing teams don't have a content volume problem—they have a workflow bottleneck.",
    body: `Over the last year, I've watched small B2B teams outpace 20-person departments—not by spamming generic AI copy, but by redesigning their marketing strategy around connected workflow automation.\n\nHere are 3 places AI automation creates immediate leverage without losing your brand voice:\n\n1. Research synthesis before writing: Turn customer call notes and support tickets into structured topic briefs in minutes.\n2. Modular asset creation: Pair every core insight with a dedicated visual card and an interactive PDF checklist.\n3. Human-in-the-loop review: Let automation draft and format, while your team focuses on sharp examples and real judgment.\n\nWhen digital marketing shifts from manual copy-pasting to intentional systems, consistency becomes effortless.`,
    cta: "Which part of your content workflow still eats up the most hours each week?",
    hashtags: [
      "#AIMarketing",
      "#MarketingStrategy",
      "#WorkflowAutomation",
      "#DigitalMarketing",
    ],
    readabilityScore: 91,
    keywordMatchScore: 94,
    approvalStatus: "pending_review",
    publishingStatus: "draft",
    scheduledAt: null,
    linkedinPostId: null,
    image: {
      id: "img-101",
      prompt:
        "Clean editorial infographic showing 3 stages of AI marketing workflow automation in deep navy and electric blue",
      style: "Infographic",
      format: "1200x627",
      previewUrl: buildMockGraphicUrl(
        "AI Marketing Workflows",
        "3 high-leverage stages without losing your brand voice",
        "#1d4ed8",
        "1200x627"
      ),
    },
    pdf: {
      id: "pdf-101",
      documentType: "Educational guide",
      title: "The Practical AI Workflow Guide for Marketing Teams",
      pageCount: 6,
      ctaLabel: "Book a Strategy Walkthrough",
      ctaUrl: "https://example.com/ai-marketing-guide",
      sections: [
        "Cover & Executive Summary",
        "Where Manual Workflows Break",
        "3-Stage AI Automation Blueprint",
        "Human-in-the-Loop Quality Checklist",
      ],
    },
    createdAt: "2026-12-12T08:30:00Z",
  },
  {
    id: "post-102",
    briefId: "brief-1",
    templateId: "tpl-insights",
    topic: "Lead Generation with Workflow Automation",
    keywords: ["Lead generation", "workflow automation", "AI automation"],
    hook: "Interactive PDF lead magnets are quietly beating static landing pages on LinkedIn.",
    body: `Look at what earns saves and shares in B2B feeds right now: tangible, zero-friction resources people can read directly inside the feed.\n\nWhen you pair a crisp 150-word insight with a well-structured 5-page PDF checklist—complete with clickable next steps—two things happen:\n\n• Dwell time climbs because readers flip through the slides.\n• High-intent prospects click straight from the final page without hunting for a link in comments.\n\nPair that with automated weekly scheduling and your distribution engine compounds while you stay focused on product and customers.`,
    cta: "Have you tested native LinkedIn document carousels for lead generation yet?",
    hashtags: ["#LeadGeneration", "#B2BMarketing", "#ContentSystems"],
    readabilityScore: 89,
    keywordMatchScore: 88,
    approvalStatus: "approved",
    publishingStatus: "scheduled",
    scheduledAt: "2026-12-14T09:00:00",
    linkedinPostId: null,
    image: {
      id: "img-102",
      prompt:
        "Minimalist dark-slate comparison card illustrating LinkedIn document carousel dwell time vs static link posts",
      style: "Minimal SaaS Card",
      format: "1200x1200",
      previewUrl: buildMockGraphicUrl(
        "Interactive PDF Carousels",
        "Why document posts outperform outbound link drops",
        "#0f766e",
        "1200x1200"
      ),
    },
    pdf: {
      id: "pdf-102",
      documentType: "LinkedIn carousel document",
      title: "5-Slide Carousel: High-Converting LinkedIn Lead Magnets",
      pageCount: 5,
      ctaLabel: "Download Checklist PDF",
      ctaUrl: "https://example.com/carousel-checklist",
      sections: [
        "Slide 1: The Attention Shift",
        "Slide 2: Structure That Gets Saved",
        "Slide 3: Clickable CTA Placement",
        "Slide 4: Weekly Distribution Cadence",
      ],
    },
    createdAt: "2026-12-11T14:20:00Z",
  },
  {
    id: "post-103",
    briefId: "brief-1",
    templateId: "tpl-case-study",
    topic: "Productivity Gains from Automated Publishing",
    keywords: ["productivity", "AI automation", "marketing strategy"],
    hook: "How one founder reclaimed 6 hours every Monday using a structured LinkedIn publishing pipeline.",
    body: `Six months ago, our weekly LinkedIn cadence looked like everyone else's: scrambling at 8:45 AM to write something smart, resizing a header in a rush, and forgetting to post by Thursday.\n\nWe switched to a 4-step local workflow:\n→ One weekly brief on Sunday night\n→ Draft variations + branded visuals generated automatically\n→ 15-minute human edit & approval on Monday morning\n→ Automated Mon/Wed/Fri publishing\n\nResult: 12 consecutive weeks published, 3.2x higher profile visits, and zero Monday morning scramble.`,
    cta: "Reply 'WORKFLOW' if you want a breakdown of our weekly template.",
    hashtags: ["#Productivity", "#FounderLedGrowth", "#LinkedInStrategy"],
    readabilityScore: 93,
    keywordMatchScore: 90,
    approvalStatus: "approved",
    publishingStatus: "published",
    scheduledAt: "2026-12-09T09:30:00",
    linkedinPostId: "urn:li:share:7294810293847101",
    image: {
      id: "img-103",
      prompt:
        "Portrait editorial metric card highlighting 6 hours saved per week and 3.2x profile visits",
      style: "Editorial Metric Card",
      format: "1080x1350",
      previewUrl: buildMockGraphicUrl(
        "6 Hours Reclaimed Weekly",
        "12 weeks consistent • 3.2x profile visits",
        "#4338ca",
        "1080x1350"
      ),
    },
    pdf: {
      id: "pdf-103",
      documentType: "Case study",
      title: "Case Study: Automated Weekly LinkedIn Cadence",
      pageCount: 4,
      ctaLabel: "Read Full Breakdown",
      ctaUrl: "https://example.com/case-study",
      sections: [
        "Baseline Bottleneck",
        "The 4-Step Pipeline",
        "90-Day Outcomes",
      ],
    },
    createdAt: "2026-12-08T11:00:00Z",
  },
  {
    id: "post-104",
    briefId: "brief-1",
    templateId: "tpl-thought-leadership",
    topic: "Human Judgment in AI-Assisted Content",
    keywords: ["digital marketing", "AI automation"],
    hook: "AI can draft 10 posts in 10 seconds. It still cannot replace one real customer story.",
    body: `The teams winning on LinkedIn in 2027 use AI for structure, momentum, and formatting—never to invent fake authority.\n\nIf a post has no specific point of view, no real lesson, and no trade-off, readers scroll past in 0.4 seconds.\n\nUse automation to remove friction, then spend your energy adding the one insight only you lived through.`,
    cta: "What is your non-negotiable rule before hitting Publish?",
    hashtags: ["#ThoughtLeadership", "#ContentStrategy", "#AI"],
    readabilityScore: 95,
    keywordMatchScore: 86,
    approvalStatus: "approved",
    publishingStatus: "failed",
    scheduledAt: "2026-12-10T15:00:00",
    linkedinPostId: null,
    image: {
      id: "img-104",
      prompt:
        "Bold typographic LinkedIn banner contrasting automated structure with human judgment",
      style: "Typography Poster",
      format: "1200x627",
      previewUrl: buildMockGraphicUrl(
        "Automation + Real Judgment",
        "Use AI for structure, keep the human POV",
        "#be123c",
        "1200x627"
      ),
    },
    pdf: {
      id: "pdf-104",
      documentType: "Whitepaper",
      title: "Editorial Standards for AI-Assisted Thought Leadership",
      pageCount: 7,
      ctaLabel: "View Editorial Checklist",
      ctaUrl: "https://example.com/editorial-standards",
      sections: ["Voice Calibration", "Anti-Cliché Rules", "Review Gate"],
    },
    createdAt: "2026-12-07T16:45:00Z",
  },
];

export const INITIAL_ACTIVITY: ActivityEvent[] = [
  {
    id: "act-1",
    title: "3 post drafts generated from brief",
    detail: "Topic: Artificial Intelligence in Digital Marketing",
    timestamp: "Today, 08:30 AM",
    status: "info",
  },
  {
    id: "act-2",
    title: "Post scheduled for Monday 09:00",
    detail: "Lead Generation with Workflow Automation",
    timestamp: "Yesterday, 02:20 PM",
    status: "success",
  },
  {
    id: "act-3",
    title: "Published to LinkedIn",
    detail: "URN urn:li:share:7294810293847101 recorded",
    timestamp: "Dec 09, 09:31 AM",
    status: "success",
  },
  {
    id: "act-4",
    title: "Publishing retry required",
    detail: "Mock token expiry simulated on post-104",
    timestamp: "Dec 10, 03:02 PM",
    status: "error",
  },
];

export const INITIAL_SETTINGS: BrandSettings = {
  brandName: "GrowthOps Studio",
  primaryColor: "#1d4ed8",
  secondaryColor: "#0f172a",
  defaultTone: "Professional, educational, engaging",
  defaultCta: "What resonated most with your team this week?",
  safeTestMode: true,
  autoPublishEnabled: false,
};
