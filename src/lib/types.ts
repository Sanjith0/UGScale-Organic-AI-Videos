// Shared domain types for UGScale.

export type Platform = "tiktok" | "instagram" | "youtube" | "facebook";

export type PersonaStatus = "connected" | "demo" | "processing";

export type ConsentStatus = "verified" | "demo" | "required";

export interface Persona {
  id: string;
  name: string;
  username: string;
  category: string;
  description: string;
  /** File id under /public/personas/<avatarId>.jpg; falls back to a gradient tile. */
  avatarId: string;
  /** Hue (0-360) for the gradient fallback avatar/poster. */
  hue: number;
  platforms: Platform[];
  status: PersonaStatus;
  consentStatus: ConsentStatus;
  commercialUseApproved: boolean;
  /** True only for the one persona wired to the real generation backend. */
  isReal: boolean;
}

export type GeneratedStatus =
  | "generated"
  | "demo-preview"
  | "processing"
  | "failed";

export interface GeneratedVideo {
  id: string;
  personaId: string;
  personaName: string;
  personaUsername: string;
  personaHue: number;
  personaAvatarId: string;
  platform: Platform;
  /** Real playable URL for the connected persona; undefined for demo posters. */
  videoUrl?: string;
  thumbnailUrl?: string;
  caption: string;
  hashtags: string[];
  status: GeneratedStatus;
  selected: boolean;
  aiDisclosureEnabled: boolean;
  /** True only for output produced by the real backend. */
  isRealGeneration: boolean;
  consentStatus: ConsentStatus;
  commercialUseApproved: boolean;
  error?: string;
}

export type CampaignStatus = "draft" | "generating" | "ready" | "simulated";

export interface Campaign {
  id: string;
  name: string;
  sourceHue: number;
  personaCount: number;
  videoCount: number;
  platforms: Platform[];
  status: CampaignStatus;
  createdAt: string;
  completion: number;
}

export interface Performance {
  file: File;
  url: string;
  name: string;
  size: number;
  duration: number;
}
