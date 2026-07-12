// ⚠️ DEMO DATA. Everything in this file is illustrative content for the
// prototype — it is not derived from real analytics, accounts, or generations.

import type {
  Campaign,
  GeneratedVideo,
  Persona,
  Platform,
} from "./types";
import { ALL_PERSONAS, DEMO_PERSONAS } from "./personas";

export const PLATFORM_META: Record<
  Platform,
  { label: string; short: string; color: string }
> = {
  tiktok: { label: "TikTok", short: "TT", color: "#2de2e6" },
  instagram: { label: "Instagram Reels", short: "IG", color: "#e1568f" },
  youtube: { label: "YouTube Shorts", short: "YT", color: "#ff5470" },
  facebook: { label: "Facebook Reels", short: "FB", color: "#5b8cff" },
};

export const PLATFORM_ORDER: Platform[] = [
  "tiktok",
  "instagram",
  "youtube",
  "facebook",
];

// Caption + hashtag bank keyed by creator category.
const CAPTION_BANK: Record<
  string,
  { caption: string; hashtags: string[] }[]
> = {
  Finance: [
    {
      caption:
        "The biggest mistake people make when trying to build leverage is focusing only on one distribution channel.",
      hashtags: ["#entrepreneurship", "#creatoreconomy", "#aitools"],
    },
    {
      caption:
        "You don't have a money problem. You have a distribution problem. Here's how I'd fix it in 30 days.",
      hashtags: ["#finance", "#business", "#founders"],
    },
  ],
  Lifestyle: [
    {
      caption:
        "The 6am routine everyone copies is wrong. This is the version that actually protects your energy.",
      hashtags: ["#morningroutine", "#wellness", "#productivity"],
    },
  ],
  Fitness: [
    {
      caption:
        "Discipline isn't motivation. It's removing the decision. Here's the setup I use every single day.",
      hashtags: ["#fitness", "#discipline", "#training"],
    },
  ],
  Technology: [
    {
      caption:
        "I replaced five tools with one AI workflow this week. Full breakdown of what actually stuck.",
      hashtags: ["#aitools", "#tech", "#startup"],
    },
  ],
  Spanish: [
    {
      caption:
        "El error número uno al empezar un negocio no es el dinero — es no saber a quién le hablas.",
      hashtags: ["#negocios", "#emprendimiento", "#creadores"],
    },
  ],
  Sports: [
    {
      caption:
        "People see the goals. They don't see the 5am sessions nobody clapped for.",
      hashtags: ["#mentality", "#football", "#work"],
    },
    {
      caption: "Talent gets you noticed. Obsession keeps you there.",
      hashtags: ["#discipline", "#football", "#mindset"],
    },
  ],
  "Your Brand": [
    {
      caption:
        "One take, filmed once. Reshaped into a full creator network without a second shoot.",
      hashtags: ["#ugc", "#creatoreconomy", "#ugscale"],
    },
  ],
};

export function captionFor(category: string, index = 0) {
  const bank = CAPTION_BANK[category] ?? CAPTION_BANK["Your Brand"];
  return bank[index % bank.length];
}

// ---- Campaigns ---------------------------------------------------------

export function getDemoCampaigns(): Campaign[] {
  return [
    {
      id: "camp-founder-advice",
      name: "Founder Advice Series",
      sourceHue: 172,
      personaCount: 5,
      videoCount: 12,
      platforms: ["tiktok", "instagram", "youtube"],
      status: "ready",
      createdAt: "2026-07-08",
      completion: 100,
    },
    {
      id: "camp-product-review",
      name: "Product Review Batch",
      sourceHue: 258,
      personaCount: 4,
      videoCount: 9,
      platforms: ["tiktok", "youtube", "facebook"],
      status: "simulated",
      createdAt: "2026-07-06",
      completion: 100,
    },
    {
      id: "camp-morning-routine",
      name: "Morning Routine Campaign",
      sourceHue: 322,
      personaCount: 3,
      videoCount: 6,
      platforms: ["instagram", "tiktok"],
      status: "generating",
      createdAt: "2026-07-05",
      completion: 62,
    },
    {
      id: "camp-ai-tools",
      name: "AI Tools Breakdown",
      sourceHue: 202,
      personaCount: 4,
      videoCount: 11,
      platforms: ["youtube", "tiktok", "facebook"],
      status: "ready",
      createdAt: "2026-07-02",
      completion: 100,
    },
    {
      id: "camp-creator-growth",
      name: "Creator Growth Series",
      sourceHue: 32,
      personaCount: 5,
      videoCount: 14,
      platforms: ["tiktok", "instagram", "youtube", "facebook"],
      status: "draft",
      createdAt: "2026-06-29",
      completion: 18,
    },
  ];
}

// ---- Analytics ---------------------------------------------------------

export interface DemoAnalytics {
  activePersonas: number;
  videosGenerated: number;
  accountsConnected: number;
  platforms: number;
  contentThisWeek: number;
  estimatedReach: string;
  weeklyOutput: number[];
  reachByPlatform: { platform: Platform; share: number }[];
}

export function getDemoAnalytics(): DemoAnalytics {
  return {
    activePersonas: 5,
    videosGenerated: 128,
    accountsConnected: 14,
    platforms: 4,
    contentThisWeek: 36,
    estimatedReach: "840K",
    weeklyOutput: [8, 12, 9, 15, 11, 18, 22, 19, 24, 21, 28, 36],
    reachByPlatform: [
      { platform: "tiktok", share: 41 },
      { platform: "instagram", share: 28 },
      { platform: "youtube", share: 19 },
      { platform: "facebook", share: 12 },
    ],
  };
}

// ---- Standalone demo generated videos (for the /generated showcase when
// the user has not run a real generation yet) ---------------------------

export function buildDemoVideosForPersona(
  persona: Persona,
  captionIndex = 0
): GeneratedVideo[] {
  const { caption, hashtags } = captionFor(persona.category, captionIndex);
  return persona.platforms.map((platform) => ({
    id: `${persona.id}-${platform}`,
    personaId: persona.id,
    personaName: persona.name,
    personaUsername: persona.username,
    personaHue: persona.hue,
    personaAvatarId: persona.avatarId,
    platform,
    videoUrl: undefined,
    caption,
    hashtags,
    status: "demo-preview",
    selected: false,
    aiDisclosureEnabled: true,
    isRealGeneration: false,
    consentStatus: persona.consentStatus,
    commercialUseApproved: persona.commercialUseApproved,
    error: undefined,
  }));
}

export function getDemoGeneratedVideos(): GeneratedVideo[] {
  return DEMO_PERSONAS.flatMap((p, idx) =>
    buildDemoVideosForPersona(p, idx)
  ).slice(0, 12);
}

export const CREATOR_NETWORK = ALL_PERSONAS;
