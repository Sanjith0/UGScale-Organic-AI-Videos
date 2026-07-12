"use client";

import { useState } from "react";
import Link from "next/link";
import { getDemoGeneratedVideos, PLATFORM_META, PLATFORM_ORDER } from "@/lib/demo";
import { DistributionModal } from "@/components/distribution";
import { Button, Card, DemoModeNotice, SectionEyebrow } from "@/components/ui";

export default function DistributionPage() {
  const [open, setOpen] = useState(false);
  const demoVideos = getDemoGeneratedVideos();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <SectionEyebrow>Distribution</SectionEyebrow>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        Distribute your creator network
      </h1>
      <p className="mt-2 max-w-2xl text-muted">
        Prepare platform-specific variants, captions, and disclosures, then
        publish across accounts. Proxy-assisted, multi-account distribution is a
        future product concept.
      </p>

      <div className="mt-5">
        <DemoModeNotice>
          <span className="font-semibold text-[#b3a7ff]">Simulated.</span> No
          proxies or social accounts are connected. Running distribution here
          simulates the flow and posts nothing publicly.
        </DemoModeNotice>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PLATFORM_ORDER.map((p) => (
          <Card key={p} className="p-4">
            <span
              className="grid h-8 w-8 place-items-center rounded-lg text-xs font-bold text-[#06070a]"
              style={{ background: PLATFORM_META[p].color }}
            >
              {PLATFORM_META[p].short}
            </span>
            <div className="mt-3 text-sm font-medium">{PLATFORM_META[p].label}</div>
            <div className="text-xs text-faint">Not connected · demo</div>
          </Card>
        ))}
      </div>

      <Card className="mt-6 p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="font-display text-lg font-semibold">
              Run a distribution simulation
            </div>
            <p className="mt-1 text-sm text-muted">
              Uses your demo creator network ({demoVideos.length} videos). To
              distribute a real generation, open{" "}
              <Link href="/generated" className="text-accent underline">
                Generated Videos
              </Link>{" "}
              and choose Post Selected.
            </p>
          </div>
          <Button variant="primary" onClick={() => setOpen(true)}>
            Open Distribution
          </Button>
        </div>
      </Card>

      <DistributionModal
        open={open}
        onClose={() => setOpen(false)}
        videos={demoVideos}
      />
    </div>
  );
}
