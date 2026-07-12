import type { Persona } from "./types";

// The connected persona is backed by a real reference photo in the repo
// (public/personas/connected.jpg) and is the ONLY persona that invokes the
// real generation backend. Drop a jpg/png there (>=300px per side, aspect
// ratio within 1:2.5 - 2.5:1) to enable real generation; without it, real
// generation reports a clear "missing reference image" state.
export const CONNECTED_PERSONA: Persona = {
  id: "connected",
  name: "Erling Haaland",
  username: "@haalandgoat",
  category: "Sports",
  description:
    "Elite striker energy. Your connected reference — the only persona that renders on the real backend.",
  avatarId: "connected",
  hue: 200,
  platforms: ["tiktok", "instagram"],
  status: "connected",
  consentStatus: "verified",
  commercialUseApproved: true,
  isReal: true,
};

// ⚠️ Fictional demo personas. These are simulated only — selecting them never
// calls the real backend. Photos are optional (gradient fallback is shown).
export const DEMO_PERSONAS: Persona[] = [
  {
    id: "alex-carter",
    name: "Alex Carter",
    username: "@alexbuildswealth",
    category: "Finance",
    description: "Personal finance, entrepreneurship, and business advice.",
    avatarId: "alex-carter",
    hue: 258,
    platforms: ["tiktok", "youtube", "instagram"],
    status: "demo",
    consentStatus: "demo",
    commercialUseApproved: false,
    isReal: false,
  },
  {
    id: "maya-chen",
    name: "Maya Chen",
    username: "@mayaliving",
    category: "Lifestyle",
    description: "Lifestyle, wellness, routines, and productivity.",
    avatarId: "maya-chen",
    hue: 322,
    platforms: ["instagram", "tiktok"],
    status: "demo",
    consentStatus: "demo",
    commercialUseApproved: false,
    isReal: false,
  },
  {
    id: "jordan-brooks",
    name: "Jordan Brooks",
    username: "@jordantrains",
    category: "Fitness",
    description: "Fitness, discipline, training, and nutrition.",
    avatarId: "jordan-brooks",
    hue: 32,
    platforms: ["tiktok", "youtube"],
    status: "demo",
    consentStatus: "demo",
    commercialUseApproved: false,
    isReal: false,
  },
  {
    id: "marcus-reed",
    name: "Marcus Reed",
    username: "@marcustech",
    category: "Technology",
    description: "AI tools, software reviews, and startup content.",
    avatarId: "marcus-reed",
    hue: 202,
    platforms: ["youtube", "tiktok", "facebook"],
    status: "demo",
    consentStatus: "demo",
    commercialUseApproved: false,
    isReal: false,
  },
  {
    id: "sofia-reyes",
    name: "Sofia Reyes",
    username: "@sofiacreates",
    category: "Spanish",
    description: "Spanish-language business and lifestyle content.",
    avatarId: "sofia-reyes",
    hue: 138,
    platforms: ["instagram", "facebook"],
    status: "demo",
    consentStatus: "demo",
    commercialUseApproved: false,
    isReal: false,
  },
];

export const ALL_PERSONAS: Persona[] = [CONNECTED_PERSONA, ...DEMO_PERSONAS];

/** Mocked accessor kept isolated so the data source is easy to swap later. */
export function getDemoPersonas(): Persona[] {
  return DEMO_PERSONAS;
}

export const PERSONA_CATEGORIES = Array.from(
  new Set(ALL_PERSONAS.map((p) => p.category))
);

export const personaAvatarPath = (avatarId: string) =>
  `/personas/${avatarId}.jpg`;

/** Reference image used by the real backend for the connected persona. */
export const CONNECTED_REFERENCE_PATH = personaAvatarPath(
  CONNECTED_PERSONA.avatarId
);

export function getPersonaById(id: string): Persona | undefined {
  return ALL_PERSONAS.find((p) => p.id === id);
}
