"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getDemoCampaigns } from "@/lib/demo";
import type { CampaignStatus } from "@/lib/types";
import { CampaignCard } from "@/components/dashboard-bits";
import { Button, DemoModeNotice, SectionEyebrow, Sparkle } from "@/components/ui";

const FILTERS: (CampaignStatus | "all")[] = [
  "all",
  "ready",
  "generating",
  "simulated",
  "draft",
];

export default function CampaignsPage() {
  const all = getDemoCampaigns();
  const [filter, setFilter] = useState<CampaignStatus | "all">("all");
  const campaigns = useMemo(
    () => (filter === "all" ? all : all.filter((c) => c.status === filter)),
    [all, filter]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionEyebrow>Campaigns</SectionEyebrow>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Campaigns
          </h1>
          <p className="mt-2 max-w-xl text-muted">
            Every performance becomes a campaign — one source video fanned across
            personas and platforms.
          </p>
        </div>
        <Link href="/create">
          <Button variant="primary">
            <Sparkle /> New campaign
          </Button>
        </Link>
      </div>

      <div className="mt-5">
        <DemoModeNotice>
          Campaigns shown here are demo data illustrating the workflow.
        </DemoModeNotice>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-xs capitalize transition ${
              filter === f
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-border text-muted hover:text-fg"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} campaign={c} />
        ))}
      </div>
      {campaigns.length === 0 && (
        <p className="py-12 text-center text-sm text-muted">
          No {filter} campaigns.
        </p>
      )}
    </div>
  );
}
