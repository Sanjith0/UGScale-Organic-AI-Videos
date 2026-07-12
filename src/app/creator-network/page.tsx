"use client";

import { PersonaGrid } from "@/components/personas";
import { DemoModeNotice, SectionEyebrow } from "@/components/ui";

export default function CreatorNetworkPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <SectionEyebrow>Creator Network</SectionEyebrow>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        Your creator roster
      </h1>
      <p className="mt-2 max-w-xl text-muted">
        Manage the personas your performances can become. One connected persona
        renders for real; the rest are demo personas.
      </p>

      <div className="mt-5">
        <DemoModeNotice>
          <span className="font-semibold text-[#b3a7ff]">Connected vs demo.</span>{" "}
          The <span className="font-medium">Connected</span> persona is backed by
          your stored reference image and uses the real backend. Demo personas
          are illustrative and never call the backend.
        </DemoModeNotice>
      </div>

      <div className="mt-6">
        <PersonaGrid selectable={false} />
      </div>
    </div>
  );
}
