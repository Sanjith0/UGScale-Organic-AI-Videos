"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { GeneratedVideo, Performance, Persona } from "@/lib/types";
import {
  ALL_PERSONAS,
  CONNECTED_PERSONA,
  CONNECTED_REFERENCE_PATH,
  DEMO_PERSONAS,
} from "@/lib/personas";
import { captionFor } from "@/lib/demo";
import { MOCK_GENERATION, MOCK_GENERATED_VIDEO } from "@/lib/config";
import {
  generateRealVideo,
  uploadPerformance,
  uploadReferenceImage,
} from "@/lib/generation";
import {
  GENERATION_STEPS,
  runStepTicker,
  simulatePersonaGeneration,
  delay,
} from "@/lib/mock-services";

interface GenerationState {
  active: boolean;
  stepIndex: number;
  finishing: boolean;
  error: string | null;
}

interface WorkspaceValue {
  performance: Performance | null;
  setPerformance: (p: Performance | null) => void;
  clearPerformance: () => void;

  selectedPersonaIds: string[];
  togglePersona: (id: string) => void;
  selectAllPersonas: () => void;
  clearPersonaSelection: () => void;
  isPersonaSelected: (id: string) => boolean;

  generation: GenerationState;
  generate: () => Promise<void>;

  /** Explicit, post-generation fan-out to simulated persona previews. */
  previewsPhase: "idle" | "running" | "done";
  generatePersonaPreviews: () => Promise<void>;

  generatedVideos: GeneratedVideo[];
  setGeneratedVideos: (v: GeneratedVideo[]) => void;
  toggleVideoSelected: (id: string) => void;
  selectVideos: (ids: string[]) => void;
  clearVideoSelection: () => void;
  updateVideo: (id: string, patch: Partial<GeneratedVideo>) => void;
  regenerateVideos: (ids: string[]) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceValue | null>(null);

function makeCard(
  persona: Persona,
  platform: GeneratedVideo["platform"],
  captionIndex: number,
  overrides: Partial<GeneratedVideo>
): GeneratedVideo {
  const { caption, hashtags } = captionFor(persona.category, captionIndex);
  return {
    id: `${persona.id}-${platform}-${Math.random().toString(36).slice(2, 8)}`,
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
    ...overrides,
  };
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [performance, setPerformance] = useState<Performance | null>(null);
  const [selectedPersonaIds, setSelectedPersonaIds] = useState<string[]>([
    "connected",
  ]);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [generation, setGeneration] = useState<GenerationState>({
    active: false,
    stepIndex: 0,
    finishing: false,
    error: null,
  });
  const [previewsPhase, setPreviewsPhase] = useState<
    "idle" | "running" | "done"
  >("idle");

  const clearPerformance = useCallback(() => setPerformance(null), []);

  const togglePersona = useCallback((id: string) => {
    setSelectedPersonaIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);
  const selectAllPersonas = useCallback(
    () => setSelectedPersonaIds(ALL_PERSONAS.map((p) => p.id)),
    []
  );
  const clearPersonaSelection = useCallback(
    () => setSelectedPersonaIds([]),
    []
  );
  const isPersonaSelected = useCallback(
    (id: string) => selectedPersonaIds.includes(id),
    [selectedPersonaIds]
  );

  // REAL generation for the connected persona. Returns a card either way.
  // In MOCK_GENERATION mode it skips fal entirely and serves a stored sample
  // video so UI iteration doesn't burn tokens.
  const runConnected = useCallback(
    async (persona: Persona, file: File): Promise<GeneratedVideo[]> => {
      if (MOCK_GENERATION) {
        await delay(1400); // let the progress UI play out
        try {
          const head = await fetch(MOCK_GENERATED_VIDEO, { method: "HEAD" });
          if (!head.ok) {
            throw new Error(
              `Mock mode is on but no sample video at public${MOCK_GENERATED_VIDEO}. Add the file or unset NEXT_PUBLIC_MOCK_GENERATION.`
            );
          }
        } catch (e) {
          return [
            makeCard(persona, persona.platforms[0], 0, {
              status: "failed",
              isRealGeneration: true,
              error: e instanceof Error ? e.message : String(e),
            }),
          ];
        }
        return [
          makeCard(persona, persona.platforms[0], 0, {
            status: "generated",
            isRealGeneration: true,
            videoUrl: MOCK_GENERATED_VIDEO,
          }),
        ];
      }
      try {
        const { videoUrl, frameUrl } = await uploadPerformance(file);
        const referenceImageUrl = await uploadReferenceImage(
          CONNECTED_REFERENCE_PATH
        );
        const outUrl = await generateRealVideo({
          frameUrl,
          videoUrl,
          referenceImageUrl,
        });
        return [
          makeCard(persona, persona.platforms[0], 0, {
            status: "generated",
            isRealGeneration: true,
            videoUrl: outUrl,
          }),
        ];
      } catch (e) {
        return [
          makeCard(persona, persona.platforms[0], 0, {
            status: "failed",
            isRealGeneration: true,
            error: e instanceof Error ? e.message : String(e),
          }),
        ];
      }
    },
    []
  );

  // Initial generation: the connected persona ONLY. No persona simulation runs
  // during this pass — the result is your performance vs. the generated video.
  const generate = useCallback(async () => {
    if (!performance) return;
    setGeneration({ active: true, stepIndex: 0, finishing: false, error: null });
    setPreviewsPhase("idle");

    const ticker = runStepTicker(GENERATION_STEPS, (i) =>
      setGeneration((g) => ({ ...g, stepIndex: i }))
    );
    const realTask = runConnected(CONNECTED_PERSONA, performance.file);

    try {
      await ticker;
      setGeneration((g) => ({ ...g, finishing: true }));
      const cards = await realTask;
      setGeneratedVideos(cards);
      setGeneration({
        active: false,
        stepIndex: GENERATION_STEPS.length - 1,
        finishing: false,
        error: null,
      });
      router.push("/generated");
    } catch (e) {
      setGeneration({
        active: false,
        stepIndex: 0,
        finishing: false,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }, [performance, runConnected, router]);

  // Separate, explicit fan-out to simulated persona previews (never during the
  // initial generation). Appends demo-preview cards for the selected demo
  // personas — or all of them if none are specifically selected.
  const generatePersonaPreviews = useCallback(async () => {
    const chosen = DEMO_PERSONAS.filter((p) =>
      selectedPersonaIds.includes(p.id)
    );
    const targets = chosen.length ? chosen : DEMO_PERSONAS;
    setPreviewsPhase("running");
    const results = await Promise.all(
      targets.map((p, i) =>
        simulatePersonaGeneration(p, i).catch(() => [
          makeCard(p, p.platforms[0], i, {
            status: "failed",
            error: "Demo simulation failed. Please retry.",
          }),
        ])
      )
    );
    setGeneratedVideos((prev) => [...prev, ...results.flat()]);
    setPreviewsPhase("done");
  }, [selectedPersonaIds]);

  const toggleVideoSelected = useCallback((id: string) => {
    setGeneratedVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v))
    );
  }, []);
  const selectVideos = useCallback((ids: string[]) => {
    const set = new Set(ids);
    setGeneratedVideos((prev) =>
      prev.map((v) => ({ ...v, selected: set.has(v.id) }))
    );
  }, []);
  const clearVideoSelection = useCallback(() => {
    setGeneratedVideos((prev) => prev.map((v) => ({ ...v, selected: false })));
  }, []);
  const updateVideo = useCallback(
    (id: string, patch: Partial<GeneratedVideo>) => {
      setGeneratedVideos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, ...patch } : v))
      );
    },
    []
  );

  // Regenerate: demo cards run a simulated processing cycle; a real card would
  // re-run the backend, but here we surface a processing state then restore.
  const regenerateVideos = useCallback(
    async (ids: string[]) => {
      const set = new Set(ids);
      setGeneratedVideos((prev) =>
        prev.map((v) =>
          set.has(v.id) ? { ...v, status: "processing" } : v
        )
      );
      await delay(1400);
      setGeneratedVideos((prev) =>
        prev.map((v) =>
          set.has(v.id)
            ? {
                ...v,
                status: v.isRealGeneration ? "generated" : "demo-preview",
              }
            : v
        )
      );
    },
    []
  );

  const value = useMemo<WorkspaceValue>(
    () => ({
      performance,
      setPerformance,
      clearPerformance,
      selectedPersonaIds,
      togglePersona,
      selectAllPersonas,
      clearPersonaSelection,
      isPersonaSelected,
      generation,
      generate,
      previewsPhase,
      generatePersonaPreviews,
      generatedVideos,
      setGeneratedVideos,
      toggleVideoSelected,
      selectVideos,
      clearVideoSelection,
      updateVideo,
      regenerateVideos,
    }),
    [
      performance,
      clearPerformance,
      selectedPersonaIds,
      togglePersona,
      selectAllPersonas,
      clearPersonaSelection,
      isPersonaSelected,
      generation,
      generate,
      previewsPhase,
      generatePersonaPreviews,
      generatedVideos,
      toggleVideoSelected,
      selectVideos,
      clearVideoSelection,
      updateVideo,
      regenerateVideos,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
