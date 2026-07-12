"use client";

import { useMemo, useState } from "react";
import { useWorkspace } from "./workspace";
import { ALL_PERSONAS, PERSONA_CATEGORIES } from "@/lib/personas";
import type { Persona } from "@/lib/types";
import {
  Badge,
  Button,
  ComplianceBadge,
  DemoModeNotice,
  Modal,
  PersonaAvatar,
  PlatformChip,
} from "./ui";

export function PersonaGrid({
  selectable = true,
  showToolbar = true,
}: {
  selectable?: boolean;
  showToolbar?: boolean;
}) {
  const {
    selectedPersonaIds,
    togglePersona,
    selectAllPersonas,
    clearPersonaSelection,
    isPersonaSelected,
  } = useWorkspace();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_PERSONAS.filter((p) => {
      const matchesCat = category === "All" || p.category === category;
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.username.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [query, category]);

  return (
    <div>
      {showToolbar && (
        <div className="mb-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search personas…"
                aria-label="Search personas"
                className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {selectable && (
                <>
                  <span className="text-sm text-muted">
                    <span className="font-semibold text-fg">
                      {selectedPersonaIds.length}
                    </span>{" "}
                    selected
                  </span>
                  <Button variant="ghost" onClick={selectAllPersonas}>
                    Select All
                  </Button>
                  <Button variant="ghost" onClick={clearPersonaSelection}>
                    Clear Selection
                  </Button>
                </>
              )}
              <Button variant="secondary" onClick={() => setAddOpen(true)}>
                + Add Persona
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", ...PERSONA_CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  category === cat
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-border text-muted hover:text-fg"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <PersonaCard
            key={p.id}
            persona={p}
            selectable={selectable}
            selected={isPersonaSelected(p.id)}
            onToggle={() => togglePersona(p.id)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-muted">
          No personas match “{query}”.
        </p>
      )}

      <AddPersonaModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}

export function PersonaCard({
  persona,
  selectable = true,
  selected = false,
  onToggle,
}: {
  persona: Persona;
  selectable?: boolean;
  selected?: boolean;
  onToggle?: () => void;
}) {
  const clickable = selectable && !!onToggle;
  return (
    <div
      role={clickable ? "checkbox" : undefined}
      aria-checked={clickable ? selected : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onToggle : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggle?.();
              }
            }
          : undefined
      }
      className={`group rounded-2xl border bg-surface/50 p-4 text-left transition ${
        clickable ? "cursor-pointer" : ""
      } ${
        selected
          ? "border-accent/70 shadow-[0_0_0_1px_rgba(45,226,230,0.35),0_0_30px_-12px_rgba(45,226,230,0.7)]"
          : "border-border-soft hover:border-border"
      }`}
    >
      <div className="flex items-start gap-3">
        <PersonaAvatar
          avatarId={persona.avatarId}
          hue={persona.hue}
          name={persona.name}
          className="h-14 w-14 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-semibold">{persona.name}</div>
              <div className="truncate text-xs text-muted">
                {persona.username}
              </div>
            </div>
            {selectable && (
              <span
                aria-hidden
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] transition ${
                  selected
                    ? "border-accent bg-accent text-[#06070a]"
                    : "border-border text-transparent group-hover:border-accent/50"
                }`}
              >
                ✓
              </span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{persona.category}</Badge>
            {persona.platforms.map((pl) => (
              <PlatformChip key={pl} platform={pl} size="xs" />
            ))}
          </div>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-muted">
        {persona.description}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border-soft pt-3">
        <ComplianceBadge label={persona.isReal ? "Connected" : "Demo Persona"} />
        {persona.consentStatus === "verified" && (
          <ComplianceBadge label="Consent Verified" />
        )}
        {persona.commercialUseApproved && (
          <ComplianceBadge label="Commercial Use Approved" />
        )}
      </div>
    </div>
  );
}

export function AddPersonaModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Persona"
      wide
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onClose} title="Preview only">
            Save Persona
          </Button>
        </>
      }
    >
      <DemoModeNotice className="mb-5">
        <span className="font-semibold text-[#b3a7ff]">
          Persona creation is shown as a product preview in this prototype.
        </span>{" "}
        Fields below are illustrative and are not saved.
      </DemoModeNotice>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Persona name">
          <Input placeholder="e.g. Alex Carter" />
        </Field>
        <Field label="Username">
          <Input placeholder="@handle" />
        </Field>
        <Field label="Category">
          <Select options={["Finance", "Lifestyle", "Fitness", "Technology", "Spanish"]} />
        </Field>
        <Field label="Voice preference">
          <Select options={["Match original", "Warm", "Energetic", "Calm", "Authoritative"]} />
        </Field>
        <Field label="Reference photos" full>
          <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-faint">
            Drop 1–5 reference photos (preview only)
          </div>
        </Field>
        <Field label="Target platforms" full>
          <div className="flex flex-wrap gap-2">
            {["TikTok", "Instagram Reels", "YouTube Shorts", "Facebook Reels"].map(
              (p) => (
                <label
                  key={p}
                  className="flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-muted"
                >
                  <input type="checkbox" className="accent-accent" /> {p}
                </label>
              )
            )}
          </div>
        </Field>
        <Field label="Description" full>
          <textarea
            rows={2}
            placeholder="What this persona is known for…"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
          />
        </Field>
        <Field label="Brand instructions" full>
          <textarea
            rows={2}
            placeholder="Tone, do's and don'ts, disclaimers…"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
          />
        </Field>
      </div>

      <div className="mt-4 space-y-2 rounded-xl border border-border-soft bg-bg/40 p-4">
        <label className="flex items-start gap-2.5 text-sm">
          <input type="checkbox" className="mt-0.5 accent-accent" />
          <span>
            I confirm this persona has provided{" "}
            <span className="font-medium text-fg">consent</span> to be used.
          </span>
        </label>
        <label className="flex items-start gap-2.5 text-sm">
          <input type="checkbox" className="mt-0.5 accent-accent" />
          <span>
            I have{" "}
            <span className="font-medium text-fg">
              commercial-use authorization
            </span>{" "}
            for this likeness.
          </span>
        </label>
      </div>
    </Modal>
  );
}

function Field({
  label,
  full,
  children,
}: {
  label: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
    />
  );
}
function Select({ options }: { options: string[] }) {
  return (
    <select className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent">
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
