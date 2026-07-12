"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DISTRIBUTION_STEPS,
  simulateMultiPlatformDistribution,
  type DistributionResult,
} from "@/lib/mock-services";
import { PLATFORM_META, PLATFORM_ORDER } from "@/lib/demo";
import type { GeneratedVideo, Platform } from "@/lib/types";
import { Badge, Button, DemoModeNotice, Modal, Spinner } from "./ui";

type Phase = "config" | "progress" | "complete";
type Schedule = "now" | "later" | "stagger" | "smart";

const OPTIONS = [
  "Add AI-modified-content disclosure",
  "Apply platform-safe caption formatting",
  "Stagger publishing times",
  "Avoid duplicate captions",
  "Use unique thumbnails",
  "Require final human approval",
];

export function DistributionModal({
  open,
  onClose,
  videos,
}: {
  open: boolean;
  onClose: () => void;
  videos: GeneratedVideo[];
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("config");
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState<DistributionResult | null>(null);
  const [schedule, setSchedule] = useState<Schedule>("now");
  const [opts, setOpts] = useState<Record<string, boolean>>({
    "Add AI-modified-content disclosure": true,
    "Require final human approval": true,
  });

  const defaultPlatforms = useMemo(
    () => Array.from(new Set(videos.map((v) => v.platform))),
    [videos]
  );
  const [platforms, setPlatforms] = useState<Platform[]>(defaultPlatforms);

  const personas = useMemo(
    () => Array.from(new Set(videos.map((v) => v.personaUsername))),
    [videos]
  );
  const accounts = personas; // demo: one authorized account per persona

  const reset = () => {
    setPhase("config");
    setStepIndex(0);
    setResult(null);
  };
  const close = () => {
    reset();
    onClose();
  };

  const run = async () => {
    setPhase("progress");
    const res = await simulateMultiPlatformDistribution(
      {
        videoCount: videos.length,
        personaCount: personas.length,
        platforms,
        accountNames: accounts,
      },
      setStepIndex
    );
    setResult(res);
    setPhase("complete");
  };

  const togglePlatform = (p: Platform) =>
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );

  return (
    <Modal
      open={open}
      onClose={close}
      wide
      title={
        phase === "complete"
          ? "Distribution Simulation Complete"
          : "Distribute Creator Network"
      }
      footer={
        phase === "config" ? (
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={run}
              disabled={videos.length === 0 || platforms.length === 0}
            >
              Post Selected Videos
            </Button>
          </>
        ) : phase === "complete" ? (
          <>
            <Button
              variant="secondary"
              onClick={() => {
                close();
                router.push("/");
              }}
            >
              Return to Dashboard
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                close();
                router.push("/campaigns");
              }}
            >
              View Campaign
            </Button>
            <Button variant="primary" onClick={() => exportPackage(videos)}>
              Export Content Package
            </Button>
          </>
        ) : undefined
      }
    >
      {phase === "config" && (
        <DistributionConfig
          videos={videos}
          personas={personas}
          accounts={accounts}
          platforms={platforms}
          togglePlatform={togglePlatform}
          schedule={schedule}
          setSchedule={setSchedule}
          opts={opts}
          setOpts={setOpts}
        />
      )}
      {phase === "progress" && <DistributionProgress stepIndex={stepIndex} />}
      {phase === "complete" && result && (
        <DistributionComplete result={result} platforms={platforms} />
      )}
    </Modal>
  );
}

function DistributionConfig({
  videos,
  personas,
  accounts,
  platforms,
  togglePlatform,
  schedule,
  setSchedule,
  opts,
  setOpts,
}: {
  videos: GeneratedVideo[];
  personas: string[];
  accounts: string[];
  platforms: Platform[];
  togglePlatform: (p: Platform) => void;
  schedule: Schedule;
  setSchedule: (s: Schedule) => void;
  opts: Record<string, boolean>;
  setOpts: (o: Record<string, boolean>) => void;
}) {
  return (
    <div className="space-y-5">
      <DemoModeNotice>
        <span className="font-semibold text-[#b3a7ff]">Simulation only.</span>{" "}
        UGScale mentions proxy-assisted distribution as a future concept — no
        proxies or accounts are currently connected, and nothing is published.
      </DemoModeNotice>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Selected videos" value={videos.length} />
        <Stat label="Personas" value={personas.length} />
        <Stat label="Accounts" value={accounts.length} />
        <Stat label="Platforms" value={platforms.length} />
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-faint">Accounts:</span>
        {accounts.map((a) => (
          <Badge key={a} tone="neutral">
            {a}
          </Badge>
        ))}
      </div>

      <div>
        <div className="mb-2 text-sm font-medium">Platforms</div>
        <div className="flex flex-wrap gap-2">
          {PLATFORM_ORDER.map((p) => {
            const on = platforms.includes(p);
            return (
              <button
                key={p}
                onClick={() => togglePlatform(p)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                  on
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-border text-muted hover:text-fg"
                }`}
              >
                <span
                  className="grid h-4 w-4 place-items-center rounded text-[9px] font-bold text-[#06070a]"
                  style={{ background: PLATFORM_META[p].color }}
                >
                  {PLATFORM_META[p].short}
                </span>
                {PLATFORM_META[p].label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-sm font-medium">Schedule</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ["now", "Post now"],
              ["later", "Schedule for later"],
              ["stagger", "Stagger posts"],
              ["smart", "Smart distribution"],
            ] as [Schedule, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setSchedule(val)}
              className={`rounded-xl border px-3 py-2 text-xs transition ${
                schedule === val
                  ? "border-accent/60 bg-accent/10 text-accent"
                  : "border-border text-muted hover:text-fg"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-sm font-medium">Distribution rules</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {OPTIONS.map((o) => (
            <label
              key={o}
              className="flex items-center gap-2.5 rounded-xl border border-border-soft bg-bg/40 px-3 py-2 text-sm"
            >
              <input
                type="checkbox"
                checked={!!opts[o]}
                onChange={(e) => setOpts({ ...opts, [o]: e.target.checked })}
                className="accent-accent"
              />
              {o}
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge tone={opts["Add AI-modified-content disclosure"] ? "accent" : "neutral"}>
          Disclosure: {opts["Add AI-modified-content disclosure"] ? "Ready" : "Off"}
        </Badge>
        <Badge tone={opts["Require final human approval"] ? "warn" : "neutral"}>
          Human review: {opts["Require final human approval"] ? "Required" : "Skipped"}
        </Badge>
      </div>
    </div>
  );
}

export function DistributionProgress({ stepIndex }: { stepIndex: number }) {
  return (
    <div className="py-2">
      <div className="mb-4 flex items-center gap-3">
        <Spinner large />
        <div className="font-display text-base font-semibold">
          Simulating distribution…
        </div>
      </div>
      <ol className="space-y-1.5">
        {DISTRIBUTION_STEPS.map((label, i) => {
          const done = i < stepIndex;
          const active = i === stepIndex;
          return (
            <li key={label} className="flex items-center gap-3 px-1 py-1.5 text-sm">
              <span
                className={`grid h-5 w-5 place-items-center rounded-full border text-[11px] ${
                  done
                    ? "border-accent bg-accent text-[#06070a]"
                    : active
                      ? "border-accent text-accent"
                      : "border-border text-faint"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className={done || active ? "text-fg" : "text-muted"}>
                {label}
              </span>
              {active && <Spinner />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function DistributionComplete({
  result,
  platforms,
}: {
  result: DistributionResult;
  platforms: Platform[];
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-200">
        Demo Mode — Distribution was simulated. No videos were publicly posted.
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Videos prepared" value={result.videosPrepared} />
        <Stat label="Personas included" value={result.personasIncluded} />
        <Stat label="Platforms selected" value={platforms.length} />
        <Stat label="Posts simulated" value={result.postsSimulated} />
        <Stat label="Public posts created" value={result.publicPostsCreated} highlight />
      </div>

      <p className="text-xs leading-relaxed text-faint">
        Proxy-assisted, multi-account distribution is a future product concept.
        This prototype does not connect to any proxy, account, or platform.
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border-soft bg-bg/40 px-3 py-2.5">
      <div className="text-[11px] uppercase tracking-wide text-faint">{label}</div>
      <div
        className={`mt-0.5 font-display text-xl font-bold ${
          highlight ? "text-emerald-300" : "text-fg"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

// Honest export — metadata JSON only, no publishing.
function exportPackage(videos: GeneratedVideo[]) {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          note: "Simulated distribution package. No posts were published.",
          videos: videos.map((v) => ({
            persona: v.personaName,
            platform: v.platform,
            caption: v.caption,
            hashtags: v.hashtags,
            isRealGeneration: v.isRealGeneration,
          })),
        },
        null,
        2
      ),
    ],
    { type: "application/json" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ugscale-campaign-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
