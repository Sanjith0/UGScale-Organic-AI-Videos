"use client";

import { useState } from "react";
import { useWorkspace } from "@/components/workspace";
import { PerformanceUploader } from "@/components/performance-uploader";
import { PersonaGrid } from "@/components/personas";
import { GenerationProgress } from "@/components/generation";
import { Button, SectionEyebrow } from "@/components/ui";

type Step = 1 | 2;

export default function CreatePage() {
  const { performance, selectedPersonaIds, generation, generate } =
    useWorkspace();
  const [step, setStep] = useState<Step>(1);

  if (generation.active) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <GenerationProgress />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Stepper step={step} />

      {step === 1 ? (
        <section className="mt-8">
          <SectionEyebrow>One performance · No prompting</SectionEyebrow>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Upload Your Performance
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            Upload a real performance. Your movement, expressions, timing, audio,
            and delivery will become the foundation for every generated persona
            video.
          </p>

          <div className="mt-6 rounded-2xl border border-border bg-surface/50 p-5">
            <PerformanceUploader />
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              variant="primary"
              disabled={!performance}
              onClick={() => setStep(2)}
            >
              Continue to Personas →
            </Button>
          </div>
        </section>
      ) : (
        <section className="mt-8">
          <SectionEyebrow>Multiple personas · Scale horizontally</SectionEyebrow>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Choose Your Creator Network
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            We&apos;ll render your{" "}
            <span className="font-medium text-accent">initial video</span> first
            — your performance beside the generated result. The personas you
            select here are ready to fan out to as previews right after.
          </p>

          <div className="mt-6">
            <PersonaGrid />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(1)}>
              ← Back
            </Button>
            <Button variant="primary" disabled={!performance} onClick={generate}>
              Generate Video →
            </Button>
          </div>
          <p className="mt-2 text-right text-xs text-faint">
            {selectedPersonaIds.filter((id) => id !== "connected").length} persona
            {selectedPersonaIds.filter((id) => id !== "connected").length === 1
              ? ""
              : "s"}{" "}
            queued for the optional fan-out step.
          </p>
        </section>
      )}
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const items = [
    { n: 1, label: "Upload Performance" },
    { n: 2, label: "Select Personas" },
    { n: 3, label: "Generate" },
  ];
  return (
    <div className="flex items-center gap-2 text-sm">
      {items.map((it, i) => {
        const active = it.n === step;
        const done = it.n < step;
        return (
          <div key={it.n} className="flex items-center gap-2">
            <span
              className={`grid h-6 w-6 place-items-center rounded-full border text-xs ${
                done
                  ? "border-accent bg-accent text-[#06070a]"
                  : active
                    ? "border-accent text-accent"
                    : "border-border text-faint"
              }`}
            >
              {done ? "✓" : it.n}
            </span>
            <span className={active || done ? "text-fg" : "text-faint"}>
              {it.label}
            </span>
            {i < items.length - 1 && (
              <span className="mx-1 h-px w-6 bg-border sm:w-10" />
            )}
          </div>
        );
      })}
    </div>
  );
}
