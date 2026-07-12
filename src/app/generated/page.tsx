"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useWorkspace } from "@/components/workspace";
import { getDemoGeneratedVideos } from "@/lib/demo";
import { DEMO_PERSONAS } from "@/lib/personas";
import {
  BeforeAfterCompare,
  GeneratedVideoGrid,
} from "@/components/generated";
import { GenerationSummary } from "@/components/generation";
import {
  Button,
  Card,
  DemoModeNotice,
  EmptyState,
  SectionEyebrow,
  Sparkle,
  Spinner,
} from "@/components/ui";

export default function GeneratedPage() {
  const {
    performance,
    generatedVideos,
    setGeneratedVideos,
    selectedPersonaIds,
    previewsPhase,
    generatePersonaPreviews,
  } = useWorkspace();
  const seeded = useRef(false);

  const realCard = generatedVideos.find((v) => v.isRealGeneration);
  const hasRealSession = !!performance && !!realCard;
  const hasPreviews = generatedVideos.some((v) => !v.isRealGeneration);

  // Only seed demo data when there's no real session to show. Real generations
  // lead with the before/after and never get overwritten.
  useEffect(() => {
    if (!seeded.current && !hasRealSession && generatedVideos.length === 0) {
      seeded.current = true;
      setGeneratedVideos(getDemoGeneratedVideos());
    }
  }, [hasRealSession, generatedVideos.length, setGeneratedVideos]);

  const personaCount = new Set(generatedVideos.map((v) => v.personaId)).size;
  const fanOutCount =
    DEMO_PERSONAS.filter((p) => selectedPersonaIds.includes(p.id)).length ||
    DEMO_PERSONAS.length;

  // ---- Real session: lead with before/after ----
  if (hasRealSession && realCard) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionEyebrow>Generated Creator Network</SectionEyebrow>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
              Your generated video
            </h1>
          </div>
          <Link href="/create">
            <Button variant="secondary">
              <Sparkle /> New performance
            </Button>
          </Link>
        </div>

        <div className="mt-6">
          <BeforeAfterCompare
            originalUrl={performance.url}
            generated={realCard}
          />
        </div>

        {/* Fan-out — an explicit, separate step */}
        <section className="mt-8">
          {!hasPreviews ? (
            <Card className="p-6">
              <SectionEyebrow>Scale horizontally</SectionEyebrow>
              <h2 className="mt-2 font-display text-xl font-semibold">
                Fan this performance out to your creator network
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Generate persona previews for {fanOutCount} creator
                {fanOutCount === 1 ? "" : "s"} across their platforms. Previews
                are simulated demos — your connected video above is the only real
                render.
              </p>
              <div className="mt-4">
                <Button
                  variant="primary"
                  onClick={generatePersonaPreviews}
                  disabled={previewsPhase === "running"}
                >
                  {previewsPhase === "running" ? (
                    <>
                      <Spinner /> Generating previews…
                    </>
                  ) : (
                    <>
                      <Sparkle /> Generate persona previews ({fanOutCount})
                    </>
                  )}
                </Button>
              </div>
            </Card>
          ) : (
            <>
              <div className="mb-5">
                <DemoModeNotice>
                  <span className="font-semibold text-[#b3a7ff]">
                    Mixed output.
                  </span>{" "}
                  The <span className="font-medium">Generated</span> card is your
                  real render. <span className="font-medium">Demo Preview</span>{" "}
                  cards are simulated and have no media file.
                </DemoModeNotice>
              </div>
              <GenerationSummary
                selectedCount={personaCount}
                videos={generatedVideos}
              />
              <div className="mt-6">
                <GeneratedVideoGrid />
              </div>
            </>
          )}
        </section>
      </div>
    );
  }

  // ---- No real session: demo showcase ----
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionEyebrow>Generated Creator Network</SectionEyebrow>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Your creator network
          </h1>
          <p className="mt-2 max-w-xl text-muted">
            One performance, reshaped across personas and platforms.
          </p>
        </div>
        <Link href="/create">
          <Button variant="secondary">
            <Sparkle /> New performance
          </Button>
        </Link>
      </div>

      <div className="mt-5">
        <DemoModeNotice>
          <span className="font-semibold text-[#b3a7ff]">Demo network.</span>{" "}
          These are simulated previews. Run a real generation from{" "}
          <Link href="/create" className="underline">
            Create
          </Link>{" "}
          to see your performance beside its generated video.
        </DemoModeNotice>
      </div>

      {generatedVideos.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Sparkle size={22} />}
            title="No videos yet"
            description="Upload a performance to generate your first video and see the before/after."
            action={
              <Link href="/create">
                <Button variant="primary">Create From Performance</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6">
          <GeneratedVideoGrid />
        </div>
      )}
    </div>
  );
}
