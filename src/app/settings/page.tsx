"use client";

import { useState } from "react";
import { CONNECTED_REFERENCE_PATH } from "@/lib/personas";
import {
  Badge,
  Button,
  Card,
  ComplianceBadge,
  DemoModeNotice,
  SectionEyebrow,
} from "@/components/ui";

export default function SettingsPage() {
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    "Attach AI-modified-content disclosure by default": true,
    "Require human approval before any distribution": true,
    "Avoid duplicate captions across accounts": true,
    "Apply platform-safe caption formatting": true,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <SectionEyebrow>Settings</SectionEyebrow>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        Workspace settings
      </h1>

      <div className="mt-5">
        <DemoModeNotice>
          Billing, team, and account settings are shown as a product preview.
        </DemoModeNotice>
      </div>

      {/* Connected persona / real backend */}
      <Card className="mt-6 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            Connected persona
          </h2>
          <ComplianceBadge label="Connected" />
        </div>
        <p className="mt-2 text-sm text-muted">
          Real generation runs on this persona using a stored reference photo.
          Add an image at{" "}
          <code className="rounded bg-bg px-1.5 py-0.5 text-xs text-accent">
            public{CONNECTED_REFERENCE_PATH}
          </code>{" "}
          (jpg/png, ≥300px per side) to enable end-to-end real generation. Demo
          personas never call the backend.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <ComplianceBadge label="Consent Verified" />
          <ComplianceBadge label="Commercial Use Approved" />
          <ComplianceBadge label="Disclosure Ready" />
        </div>
      </Card>

      {/* Plan */}
      <Card className="mt-4 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold">Plan</h2>
            <p className="mt-1 text-sm text-muted">
              Free preview · 1 connected persona
            </p>
          </div>
          <Badge tone="violet">Preview</Badge>
        </div>
        <div className="mt-4 rounded-xl border border-accent-2/30 bg-accent-2/5 p-4">
          <div className="font-semibold text-[#b3a7ff]">UGScale Pro</div>
          <p className="mt-1 text-sm text-muted">
            Unlimited personas, connected accounts, and platforms.
          </p>
          <Button variant="primary" className="mt-3" onClick={() => {}}>
            Upgrade (preview)
          </Button>
        </div>
      </Card>

      {/* Compliance defaults */}
      <Card className="mt-4 p-5">
        <h2 className="font-display text-lg font-semibold">
          Compliance defaults
        </h2>
        <p className="mt-1 text-sm text-muted">
          Applied to new campaigns and distributions.
        </p>
        <div className="mt-4 space-y-2">
          {Object.keys(toggles).map((k) => (
            <label
              key={k}
              className="flex items-center justify-between rounded-xl border border-border-soft bg-bg/40 px-4 py-3 text-sm"
            >
              <span>{k}</span>
              <input
                type="checkbox"
                checked={toggles[k]}
                onChange={(e) =>
                  setToggles((t) => ({ ...t, [k]: e.target.checked }))
                }
                className="accent-accent"
              />
            </label>
          ))}
        </div>
      </Card>
    </div>
  );
}
