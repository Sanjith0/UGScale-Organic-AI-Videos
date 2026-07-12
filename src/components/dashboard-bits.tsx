"use client";

import type { Campaign, CampaignStatus, Persona } from "@/lib/types";
import { PLATFORM_META } from "@/lib/demo";
import { Badge, ComplianceBadge, PersonaAvatar } from "./ui";

export function MetricCard({
  label,
  value,
  hint,
  spark,
}: {
  label: string;
  value: string | number;
  hint?: string;
  spark?: number[];
}) {
  return (
    <div className="rounded-2xl border border-border-soft bg-surface/50 p-4">
      <div className="flex items-start justify-between">
        <div className="text-xs text-muted">{label}</div>
        <Badge tone="demo">Demo</Badge>
      </div>
      <div className="mt-1.5 font-display text-2xl font-bold tracking-tight">
        {value}
      </div>
      {spark && <Sparkline data={spark} />}
      {hint && <div className="mt-1 text-[11px] text-faint">{hint}</div>}
    </div>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const pts = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 26 - ((d - min) / range) * 22 - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 26" className="mt-2 h-7 w-full" preserveAspectRatio="none">
      <polyline
        points={pts}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const CAMPAIGN_TONE: Record<CampaignStatus, "positive" | "warn" | "neutral" | "accent"> = {
  ready: "positive",
  generating: "warn",
  draft: "neutral",
  simulated: "accent",
};

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-soft bg-surface/50 transition hover:border-border">
      <div
        className="relative h-24"
        style={{
          background: `linear-gradient(135deg, hsl(${campaign.sourceHue} 60% 24%), hsl(${campaign.sourceHue} 65% 12%))`,
        }}
      >
        <div className="absolute right-3 top-3">
          <Badge tone={CAMPAIGN_TONE[campaign.status]}>
            {campaign.status[0].toUpperCase() + campaign.status.slice(1)}
          </Badge>
        </div>
        <div className="absolute bottom-2 left-3 flex -space-x-1.5">
          {campaign.platforms.map((p) => (
            <span
              key={p}
              className="grid h-5 w-5 place-items-center rounded-md text-[9px] font-bold text-[#06070a] ring-2 ring-black/30"
              style={{ background: PLATFORM_META[p].color }}
            >
              {PLATFORM_META[p].short}
            </span>
          ))}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="truncate font-semibold">{campaign.name}</h4>
          <span className="shrink-0 text-xs text-faint">{campaign.createdAt}</span>
        </div>
        <div className="mt-1 text-xs text-muted">
          {campaign.personaCount} personas · {campaign.videoCount} videos
        </div>
        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${campaign.completion}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-faint">
            {campaign.completion}% complete
          </div>
        </div>
      </div>
    </div>
  );
}

export function CreatorNetworkOverview({ personas }: { personas: Persona[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-soft">
      <div className="hidden grid-cols-[1.5fr_1fr_1fr_0.8fr_1fr] gap-3 border-b border-border-soft bg-surface/40 px-4 py-2.5 text-[11px] uppercase tracking-wide text-faint sm:grid">
        <span>Creator</span>
        <span>Niche</span>
        <span>Platforms</span>
        <span>Videos</span>
        <span>Status</span>
      </div>
      {personas.map((p) => (
        <div
          key={p.id}
          className="grid grid-cols-1 items-center gap-3 border-b border-border-soft/60 px-4 py-3 last:border-0 sm:grid-cols-[1.5fr_1fr_1fr_0.8fr_1fr]"
        >
          <div className="flex items-center gap-3">
            <PersonaAvatar
              avatarId={p.avatarId}
              hue={p.hue}
              name={p.name}
              className="h-9 w-9"
              rounded="rounded-lg"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{p.name}</div>
              <div className="truncate text-xs text-muted">{p.username}</div>
            </div>
          </div>
          <div className="text-sm text-muted">{p.category}</div>
          <div className="flex gap-1">
            {p.platforms.map((pl) => (
              <span
                key={pl}
                className="grid h-5 w-5 place-items-center rounded text-[9px] font-bold text-[#06070a]"
                style={{ background: PLATFORM_META[pl].color }}
                title={PLATFORM_META[pl].label}
              >
                {PLATFORM_META[pl].short}
              </span>
            ))}
          </div>
          <div className="text-sm text-muted">
            {p.isReal ? "—" : Math.floor(8 + p.hue / 10)}
          </div>
          <div className="flex flex-wrap gap-1">
            <ComplianceBadge label={p.isReal ? "Connected" : "Demo Persona"} />
          </div>
        </div>
      ))}
    </div>
  );
}
