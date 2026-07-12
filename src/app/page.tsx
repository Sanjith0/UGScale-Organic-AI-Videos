"use client";

import { useState } from "react";
import Link from "next/link";
import { ALL_PERSONAS } from "@/lib/personas";
import { getDemoAnalytics, getDemoCampaigns } from "@/lib/demo";
import {
  Badge,
  Button,
  Card,
  DemoModeNotice,
  SectionEyebrow,
  Sparkle,
} from "@/components/ui";

const SHOWCASE_VIDEO = "/samples/generated.mp4";
const SHOWCASE_ORIGINAL = "/samples/original.mp4";
import {
  CampaignCard,
  CreatorNetworkOverview,
  MetricCard,
} from "@/components/dashboard-bits";

export default function DashboardPage() {
  const analytics = getDemoAnalytics();
  const campaigns = getDemoCampaigns();

  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="animate-rise">
          <SectionEyebrow>One performance · Multiple personas</SectionEyebrow>
          <h1 className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
            One performance.{" "}
            <span className="text-gradient">An entire creator network.</span>
          </h1>
          <p className="mt-4 max-w-xl text-muted">
            Turn authentic human videos into repeatable content across personas,
            accounts, and platforms. We preserve your motion, delivery, and
            emotion — then transform the visible persona.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/create">
              <Button variant="primary">
                <Sparkle /> Create From Performance
              </Button>
            </Link>
            <Link href="/creator-network">
              <Button variant="secondary">View Creator Network</Button>
            </Link>
          </div>
        </div>

        <HeroShowcase />
      </section>

      {/* The performance is the prompt */}
      <section className="mt-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="p-4">
            <div className="text-[11px] uppercase tracking-wide text-faint">
              Traditional AI video
            </div>
            <div className="mt-1 text-sm text-muted">
              Prompt → synthetic actor → disposable ad
            </div>
          </Card>
          <Card className="border-accent/40 bg-accent/5 p-4">
            <div className="text-[11px] uppercase tracking-wide text-accent">
              UGScale
            </div>
            <div className="mt-1 text-sm font-medium">
              Real performance → persona transformation → persistent creator
              network
            </div>
          </Card>
        </div>
        <p className="mt-3 text-xs text-faint">
          We are not generating fake performances. We are scaling real ones.
        </p>
      </section>

      <div className="mt-6">
        <DemoModeNotice>
          <span className="font-semibold text-[#b3a7ff]">Demo Mode.</span> Metrics,
          campaigns, and multi-account distribution below are illustrative. Real
          generation runs only on your connected persona in{" "}
          <Link href="/create" className="underline">
            Create
          </Link>
          .
        </DemoModeNotice>
      </div>

      {/* Metrics */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold">Overview</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <MetricCard label="Active Personas" value={analytics.activePersonas} />
          <MetricCard
            label="Videos Generated"
            value={analytics.videosGenerated}
            spark={analytics.weeklyOutput}
          />
          <MetricCard label="Accounts Connected" value={analytics.accountsConnected} />
          <MetricCard label="Platforms" value={analytics.platforms} />
          <MetricCard
            label="Prepared This Week"
            value={analytics.contentThisWeek}
          />
          <MetricCard label="Estimated Reach" value={analytics.estimatedReach} />
        </div>
      </section>

      {/* Campaigns */}
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recent campaigns</h2>
          <Link href="/campaigns" className="text-sm text-accent hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.slice(0, 3).map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </div>
      </section>

      {/* Creator network */}
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            Creator network
          </h2>
          <Link
            href="/creator-network"
            className="text-sm text-accent hover:underline"
          >
            Manage
          </Link>
        </div>
        <CreatorNetworkOverview personas={ALL_PERSONAS} />
      </section>

      {/* Authenticity */}
      <section className="mt-10 rounded-2xl border border-border-soft bg-surface/30 p-6">
        <SectionEyebrow>Authenticity, made reusable</SectionEyebrow>
        <h2 className="mt-2 font-display text-2xl font-bold">
          What UGScale preserves
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Traditional AI-video products try to generate authenticity. UGScale
          starts with authenticity and makes it reusable.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            "Genuine gestures",
            "Natural pauses",
            "Improvised delivery",
            "Emotional timing",
            "Real camera motion",
            "Human imperfections",
            "Original ideas",
            "Original audio",
          ].map((x) => (
            <span
              key={x}
              className="rounded-full border border-border bg-bg/40 px-3 py-1.5 text-sm text-muted"
            >
              {x}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

// Looping showcase of the connected persona's generated video, with dimmed
// video frames fanned out behind it to imply a whole network of generated clips.
function HeroShowcase() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative animate-rise">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[2.5rem] opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(55% 55% at 45% 25%, rgba(45,226,230,0.22), transparent 70%), radial-gradient(50% 50% at 75% 85%, rgba(124,107,245,0.22), transparent 70%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[280px]">
        {/* Original ("before") clip, dimmed and behind, fanned out to the left */}
        <OriginalFrame className="-translate-x-[7.5rem] translate-y-4 -rotate-[6deg] scale-[0.9] opacity-80" />

        {/* Ghost frames peeking out to the right */}
        <GhostFrame
          hue={322}
          letter="M"
          className="translate-x-16 -translate-y-2 rotate-[5deg] scale-[0.88] opacity-45"
        />
        <GhostFrame
          hue={258}
          letter="A"
          className="translate-x-9 -translate-y-1 rotate-[3deg] scale-[0.94] opacity-70"
        />

        {/* Before → After hint at the seam */}
        <div className="absolute left-0 top-4 z-20 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-accent/40 bg-bg/85 px-2.5 py-1 text-[10px] font-semibold text-accent shadow-lg backdrop-blur sm:flex">
          Before <span aria-hidden>→</span> After
        </div>

        {/* Main video card */}
        <div className="relative z-10 overflow-hidden rounded-2xl border border-border bg-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
          <div className="flex items-center justify-between border-b border-border-soft bg-surface/60 px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-[11px] font-bold text-[#06070a]">
                H
              </span>
              <span className="text-sm font-medium">@haalandgoat</span>
            </div>
            <Badge tone="positive">Generated</Badge>
          </div>
          <div className="relative aspect-[9/16]">
            {failed ? (
              <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(160deg,#12202b,#0b1016)] px-4 text-center text-xs text-faint">
                Add public/samples/generated.mp4 to show the showcase clip.
              </div>
            ) : (
              <video
                src={SHOWCASE_VIDEO}
                autoPlay
                muted
                loop
                playsInline
                onError={() => setFailed(true)}
                className="h-full w-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-3 pt-10">
              <div className="mb-1.5 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white backdrop-blur">
                  🔊 Original audio
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white backdrop-blur">
                  AI-modified
                </span>
              </div>
              <p className="text-[13px] font-medium leading-snug text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
                One take, filmed once — reshaped into a whole creator network.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// The user's original ("before") clip, dimmed and offset behind the main card.
// Falls back to a gradient tile if the sample file isn't present.
function OriginalFrame({ className = "" }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`absolute inset-0 hidden overflow-hidden rounded-2xl border border-border/70 shadow-[0_20px_60px_-25px_rgba(0,0,0,0.9)] sm:block ${className}`}
    >
      {failed ? (
        <div className="h-full w-full bg-[linear-gradient(160deg,#1b1d27,#0c0d13)]" />
      ) : (
        <video
          src={SHOWCASE_ORIGINAL}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
      {/* dim so the generated card stays the hero */}
      <div className="absolute inset-0 bg-black/35" />
      <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white/85 backdrop-blur">
        Before
      </span>
    </div>
  );
}

// A dimmed, offset video frame used to suggest more generated clips behind the
// main one. Hidden on small screens to avoid horizontal overflow.
function GhostFrame({
  hue,
  letter,
  className = "",
}: {
  hue: number;
  letter: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`absolute inset-0 hidden overflow-hidden rounded-2xl border border-border/70 shadow-[0_20px_60px_-25px_rgba(0,0,0,0.9)] sm:block ${className}`}
      style={{
        background: `linear-gradient(160deg, hsl(${hue} 42% 16%), hsl(${hue} 48% 9%))`,
      }}
    >
      <div className="flex h-full w-full items-center justify-center">
        <span
          className="font-display text-4xl font-bold opacity-30"
          style={{ color: `hsl(${hue} 80% 80%)` }}
        >
          {letter}
        </span>
      </div>
    </div>
  );
}
