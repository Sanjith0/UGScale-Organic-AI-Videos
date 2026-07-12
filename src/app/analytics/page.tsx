"use client";

import { getDemoAnalytics, PLATFORM_META } from "@/lib/demo";
import { MetricCard } from "@/components/dashboard-bits";
import { Card, DemoModeNotice, SectionEyebrow } from "@/components/ui";

export default function AnalyticsPage() {
  const a = getDemoAnalytics();
  const maxOut = Math.max(...a.weeklyOutput);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <SectionEyebrow>Analytics</SectionEyebrow>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        Account-growth tracking
      </h1>
      <p className="mt-2 max-w-xl text-muted">
        A preview of how UGScale reports output, reach, and platform mix across
        your creator network.
      </p>

      <div className="mt-5">
        <DemoModeNotice>
          All analytics on this page are demo data — not derived from real
          accounts or campaigns.
        </DemoModeNotice>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCard label="Videos Generated" value={a.videosGenerated} spark={a.weeklyOutput} />
        <MetricCard label="Estimated Reach" value={a.estimatedReach} />
        <MetricCard label="Active Personas" value={a.activePersonas} />
        <MetricCard label="Accounts" value={a.accountsConnected} />
        <MetricCard label="Platforms" value={a.platforms} />
        <MetricCard label="This Week" value={a.contentThisWeek} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <div className="text-sm font-medium">Weekly output</div>
          <div className="mt-4 flex h-40 items-end gap-1.5">
            {a.weeklyOutput.map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-gradient-to-t from-accent/40 to-accent"
                style={{ height: `${(v / maxOut) * 100}%` }}
                title={`Week ${i + 1}: ${v}`}
              />
            ))}
          </div>
          <div className="mt-2 text-[11px] text-faint">Last 12 weeks (demo)</div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-medium">Reach by platform</div>
          <div className="mt-4 space-y-3">
            {a.reachByPlatform.map((r) => (
              <div key={r.platform}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-muted">{PLATFORM_META[r.platform].label}</span>
                  <span className="font-medium">{r.share}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${r.share}%`,
                      background: PLATFORM_META[r.platform].color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
