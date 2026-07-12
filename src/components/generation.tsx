"use client";

import { GENERATION_STEPS } from "@/lib/mock-services";
import { useWorkspace } from "./workspace";
import { Spinner } from "./ui";
import type { GeneratedVideo } from "@/lib/types";

export function GenerationProgress() {
  const { generation } = useWorkspace();
  const { stepIndex, finishing } = generation;

  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-6">
      <div className="mb-5 flex items-center gap-3">
        <Spinner large />
        <div>
          <div className="font-display text-lg font-semibold">
            Building your creator network…
          </div>
          <p className="text-sm text-muted">
            The connected persona renders on the real backend. Demo personas are
            simulated previews.
          </p>
        </div>
      </div>

      <ol className="space-y-1.5">
        {GENERATION_STEPS.map((label, i) => {
          const done = i < stepIndex || (finishing && i <= stepIndex);
          const active = i === stepIndex && !finishing;
          return (
            <li
              key={label}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                active ? "bg-accent/5" : ""
              }`}
            >
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[11px] ${
                  done
                    ? "border-accent bg-accent text-[#06070a]"
                    : active
                      ? "border-accent text-accent"
                      : "border-border text-faint"
                }`}
              >
                {done ? "✓" : active ? "" : i + 1}
                {active && (
                  <span className="h-2 w-2 animate-spin-slow rounded-full border border-accent border-t-transparent" />
                )}
              </span>
              <span
                className={
                  done ? "text-fg" : active ? "text-fg" : "text-muted"
                }
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      {finishing && (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted">
          <Spinner /> Finalizing the real render — this can take a couple of
          minutes.
        </p>
      )}
    </div>
  );
}

export function GenerationSummary({
  selectedCount,
  videos,
}: {
  selectedCount: number;
  videos: GeneratedVideo[];
}) {
  const generated = videos.filter((v) => v.status === "generated").length;
  const demo = videos.filter((v) => v.status === "demo-preview").length;
  const failed = videos.filter((v) => v.status === "failed").length;
  const platforms = new Set(videos.map((v) => v.platform)).size;

  const rows: [string, string][] = [
    ["Selected personas", String(selectedCount)],
    ["Generated outputs", String(generated)],
    ["Demo previews", String(demo)],
    ["Estimated platform variations", String(videos.length)],
    ["Platforms targeted", String(platforms)],
    ["Motion source", "Your uploaded performance"],
    ["Audio source", "Original performance audio"],
    ["Output format", "Vertical 9:16"],
    [
      "Generation status",
      failed ? `Complete · ${failed} failed` : "Complete",
    ],
  ];

  return (
    <div className="rounded-2xl border border-border-soft bg-surface/40 p-5">
      <h3 className="font-display text-base font-semibold">Generation summary</h3>
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="flex items-center justify-between border-b border-border-soft/60 py-1.5 text-sm"
          >
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
