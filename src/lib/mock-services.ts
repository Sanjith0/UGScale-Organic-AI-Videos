// ⚠️⚠️ MOCK SERVICES ⚠️⚠️
// Everything in this file is SIMULATED. No network requests, no proxies, no
// social accounts, and no publishing occur here. These functions exist to
// represent future product capabilities with realistic progress/timing, and
// are deliberately isolated from the real generation backend in generation.ts.

import type { GeneratedVideo, Persona, Platform } from "./types";
import { captionFor } from "./demo";

export const GENERATION_STEPS = [
  "Uploading performance",
  "Extracting motion",
  "Matching the opening pose",
  "Preparing persona references",
  "Transferring the performance",
  "Preserving original audio",
  "Rendering platform previews",
  "Running quality checks",
] as const;

export const DISTRIBUTION_STEPS = [
  "Preparing platform variants",
  "Connecting authorized accounts",
  "Formatting captions",
  "Preparing upload sessions",
  "Simulating distribution",
  "Completing campaign",
] as const;

export const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Drives a cosmetic multi-step progress indicator. Calls `onStep(index)` as it
 * advances. Purely presentational — it does not perform any work.
 */
export async function runStepTicker(
  steps: readonly string[],
  onStep: (index: number) => void,
  perStepMs = 650
): Promise<void> {
  for (let i = 0; i < steps.length; i++) {
    onStep(i);
    await delay(perStepMs);
  }
}

/**
 * SIMULATED persona generation. Produces demo-preview GeneratedVideo entries
 * for a persona (one per target platform) after a short simulated delay. These
 * are never real files — `isRealGeneration` is always false.
 */
export async function simulatePersonaGeneration(
  persona: Persona,
  captionIndex = 0
): Promise<GeneratedVideo[]> {
  await delay(900 + Math.random() * 1600);
  const { caption, hashtags } = captionFor(persona.category, captionIndex);
  return persona.platforms.map((platform) => ({
    id: `${persona.id}-${platform}-${Date.now().toString(36)}`,
    personaId: persona.id,
    personaName: persona.name,
    personaUsername: persona.username,
    personaHue: persona.hue,
    personaAvatarId: persona.avatarId,
    platform,
    videoUrl: undefined,
    caption,
    hashtags,
    status: "demo-preview" as const,
    selected: false,
    aiDisclosureEnabled: true,
    isRealGeneration: false,
    consentStatus: persona.consentStatus,
    commercialUseApproved: persona.commercialUseApproved,
  }));
}

export interface DistributionInput {
  videoCount: number;
  personaCount: number;
  platforms: Platform[];
  accountNames: string[];
}

export interface DistributionResult {
  videosPrepared: number;
  personasIncluded: number;
  platformsSelected: number;
  postsSimulated: number;
  publicPostsCreated: 0; // always zero — nothing is actually posted
}

/**
 * SIMULATED multi-platform distribution. Steps through a fake publishing
 * pipeline and returns a summary. It never contacts any proxy or platform and
 * always reports 0 public posts created.
 */
export async function simulateMultiPlatformDistribution(
  input: DistributionInput,
  onStep: (index: number) => void
): Promise<DistributionResult> {
  await runStepTicker(DISTRIBUTION_STEPS, onStep, 750);
  return {
    videosPrepared: input.videoCount,
    personasIncluded: input.personaCount,
    platformsSelected: input.platforms.length,
    postsSimulated: input.videoCount * Math.max(1, input.platforms.length),
    publicPostsCreated: 0,
  };
}
