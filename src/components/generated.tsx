"use client";

import { useMemo, useRef, useState } from "react";
import { useWorkspace } from "./workspace";
import { PLATFORM_META, PLATFORM_ORDER } from "@/lib/demo";
import type { GeneratedVideo, Platform } from "@/lib/types";
import {
  Badge,
  Button,
  ComplianceBadge,
  Modal,
  PersonaAvatar,
  Spinner,
} from "./ui";
import { DistributionModal } from "./distribution";

const STATUS_BADGE: Record<GeneratedVideo["status"], string> = {
  generated: "Generated",
  "demo-preview": "Demo Preview",
  processing: "Processing",
  failed: "Generation Failed",
};

export function GeneratedVideoGrid() {
  const {
    generatedVideos,
    toggleVideoSelected,
    selectVideos,
    clearVideoSelection,
    regenerateVideos,
    updateVideo,
  } = useWorkspace();

  const [platform, setPlatform] = useState<Platform | "all">("all");
  const [editing, setEditing] = useState<GeneratedVideo | null>(null);
  const [previewing, setPreviewing] = useState<GeneratedVideo | null>(null);
  const [distributeOpen, setDistributeOpen] = useState(false);

  const visible = useMemo(
    () =>
      platform === "all"
        ? generatedVideos
        : generatedVideos.filter((v) => v.platform === platform),
    [generatedVideos, platform]
  );
  const selected = generatedVideos.filter((v) => v.selected);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PlatformFilter value={platform} onChange={setPlatform} />
        <div className="text-sm text-muted">
          <span className="font-semibold text-fg">{selected.length}</span> of{" "}
          {generatedVideos.length} videos selected
        </div>
      </div>

      <BulkActionBar
        selectedCount={selected.length}
        totalVisible={visible.length}
        onSelectAll={() => selectVideos(visible.map((v) => v.id))}
        onClear={clearVideoSelection}
        onRegenerate={() => regenerateVideos(selected.map((v) => v.id))}
        onEdit={() => selected[0] && setEditing(selected[0])}
        onExport={() => exportContentPackage(selected)}
        onPost={() => setDistributeOpen(true)}
      />

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((v) => (
          <SocialVideoPreview
            key={v.id}
            video={v}
            onToggle={() => toggleVideoSelected(v.id)}
            onRegenerate={() => regenerateVideos([v.id])}
            onEdit={() => setEditing(v)}
            onPreview={() => setPreviewing(v)}
          />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="py-12 text-center text-sm text-muted">
          No videos for this platform yet.
        </p>
      )}

      <EditVideoModal
        video={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (editing) updateVideo(editing.id, patch);
          setEditing(null);
        }}
      />
      <PreviewModal video={previewing} onClose={() => setPreviewing(null)} />
      <DistributionModal
        open={distributeOpen}
        onClose={() => setDistributeOpen(false)}
        videos={selected.length ? selected : generatedVideos}
      />
    </div>
  );
}

/**
 * Side-by-side loop: your original performance (left) vs. the generated video
 * (right). Both autoplay muted and loop; "Replay both" restarts them together.
 */
export function BeforeAfterCompare({
  originalUrl,
  generated,
}: {
  originalUrl: string;
  generated: GeneratedVideo;
}) {
  const leftRef = useRef<HTMLVideoElement>(null);
  const rightRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const replayBoth = () => {
    for (const r of [leftRef, rightRef]) {
      const el = r.current;
      if (el) {
        el.currentTime = 0;
        void el.play();
      }
    }
  };

  const hasGenerated = generated.status === "generated" && !!generated.videoUrl;

  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">
            Your performance → generated video
          </h2>
          <p className="text-sm text-muted">
            Same motion, timing, and audio — new persona. Both loop.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="text-xs"
            onClick={() => setMuted((m) => !m)}
          >
            {muted ? "🔈 Unmute" : "🔊 Mute"}
          </Button>
          <Button variant="secondary" className="text-xs" onClick={replayBoth}>
            ↻ Replay both
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ComparePane label="Your performance" tone="Original">
          <video
            ref={leftRef}
            src={originalUrl}
            autoPlay
            muted={muted}
            loop
            playsInline
            className="h-full w-full object-cover"
          />
        </ComparePane>

        <ComparePane label={generated.personaName} tone="Generated">
          {hasGenerated ? (
            <video
              ref={rightRef}
              src={generated.videoUrl}
              autoPlay
              muted={muted}
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
              <Spinner large />
              <span className="text-sm font-medium">
                {generated.status === "failed"
                  ? "Generation failed"
                  : "Generating…"}
              </span>
              {generated.error && (
                <span className="max-w-xs text-xs text-red-300">
                  {generated.error}
                </span>
              )}
            </div>
          )}
        </ComparePane>
      </div>
    </div>
  );
}

function ComparePane({
  label,
  tone,
  children,
}: {
  label: string;
  tone: "Original" | "Generated";
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[340px]">
      <div className="overflow-hidden rounded-xl border border-border-soft bg-black">
        <div className="flex items-center justify-between border-b border-border-soft bg-surface/60 px-3 py-2">
          <span className="text-sm font-medium">{label}</span>
          <Badge tone={tone === "Original" ? "neutral" : "positive"}>
            {tone}
          </Badge>
        </div>
        <div className="aspect-[9/16] bg-black">{children}</div>
      </div>
    </div>
  );
}

export function PlatformFilter({
  value,
  onChange,
}: {
  value: Platform | "all";
  onChange: (v: Platform | "all") => void;
}) {
  const items: (Platform | "all")[] = ["all", ...PLATFORM_ORDER];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`rounded-full border px-3 py-1.5 text-xs transition ${
            value === p
              ? "border-accent/50 bg-accent/10 text-accent"
              : "border-border text-muted hover:text-fg"
          }`}
        >
          {p === "all" ? "All" : PLATFORM_META[p].label}
        </button>
      ))}
    </div>
  );
}

export function BulkActionBar({
  selectedCount,
  totalVisible,
  onSelectAll,
  onClear,
  onRegenerate,
  onEdit,
  onExport,
  onPost,
}: {
  selectedCount: number;
  totalVisible: number;
  onSelectAll: () => void;
  onClear: () => void;
  onRegenerate: () => void;
  onEdit: () => void;
  onExport: () => void;
  onPost: () => void;
}) {
  const has = selectedCount > 0;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border-soft bg-surface/40 p-2.5">
      <Button variant="ghost" onClick={onSelectAll}>
        Select All ({totalVisible})
      </Button>
      <Button variant="ghost" onClick={onClear} disabled={!has}>
        Clear Selection
      </Button>
      <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
      <Button variant="ghost" onClick={onRegenerate} disabled={!has}>
        Regenerate Selected
      </Button>
      <Button variant="ghost" onClick={onEdit} disabled={!has}>
        Edit Selected
      </Button>
      <Button variant="secondary" onClick={onExport} disabled={!has}>
        Export Selected
      </Button>
      <div className="ml-auto">
        <Button variant="primary" onClick={onPost} disabled={!has}>
          Post Selected
        </Button>
      </div>
    </div>
  );
}

export function SocialVideoPreview({
  video,
  onToggle,
  onRegenerate,
  onEdit,
  onPreview,
}: {
  video: GeneratedVideo;
  onToggle: () => void;
  onRegenerate: () => void;
  onEdit: () => void;
  onPreview: () => void;
}) {
  const meta = PLATFORM_META[video.platform];
  const badgeTone =
    video.status === "generated"
      ? "positive"
      : video.status === "failed"
        ? "danger"
        : video.status === "processing"
          ? "warn"
          : "demo";

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-surface/50 transition ${
        video.selected ? "border-accent/70" : "border-border-soft"
      }`}
    >
      <div className="relative aspect-[9/16] bg-black">
        {video.status === "generated" && video.videoUrl ? (
          <video
            src={video.videoUrl}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              background: `linear-gradient(160deg, hsl(${video.personaHue} 60% 22%), hsl(${video.personaHue} 65% 10%))`,
            }}
          >
            <span
              className="font-display text-4xl font-bold opacity-40"
              style={{ color: `hsl(${video.personaHue} 90% 82%)` }}
            >
              {video.personaName.charAt(0)}
            </span>
          </div>
        )}

        {/* processing overlay */}
        {video.status === "processing" && (
          <div className="absolute inset-0 grid place-items-center bg-black/50">
            <Spinner large />
          </div>
        )}

        {/* top overlays */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
          <div className="flex items-center gap-2 rounded-full bg-black/45 py-1 pl-1 pr-2.5 backdrop-blur">
            <PersonaAvatar
              avatarId={video.personaAvatarId}
              hue={video.personaHue}
              name={video.personaName}
              className="h-6 w-6"
              rounded="rounded-full"
            />
            <span className="text-xs font-medium text-white">
              {video.personaUsername}
            </span>
          </div>
          <button
            onClick={onToggle}
            aria-label={video.selected ? "Deselect" : "Select"}
            aria-pressed={video.selected}
            className={`grid h-6 w-6 place-items-center rounded-md border text-[11px] backdrop-blur transition ${
              video.selected
                ? "border-accent bg-accent text-[#06070a]"
                : "border-white/40 bg-black/40 text-transparent hover:border-accent"
            }`}
          >
            ✓
          </button>
        </div>

        {/* platform + status */}
        <div className="absolute left-2.5 top-12 flex flex-col gap-1.5">
          <span
            className="grid h-6 w-6 place-items-center rounded-md text-[10px] font-bold text-[#06070a]"
            style={{ background: meta.color }}
            title={meta.label}
          >
            {meta.short}
          </span>
        </div>

        <div className="absolute right-2.5 top-12">
          <Badge tone={badgeTone}>{STATUS_BADGE[video.status]}</Badge>
        </div>

        {/* TikTok-style caption overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-3 pb-3 pt-10">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white backdrop-blur">
              🔊 Original audio
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white backdrop-blur">
              AI-modified
            </span>
          </div>
          <p className="line-clamp-2 text-[13px] font-medium leading-snug text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
            {video.caption}
          </p>
          <p className="mt-1 line-clamp-1 text-xs font-medium text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
            {video.hashtags.join(" ")}
          </p>
        </div>
      </div>

      <div className="space-y-2.5 p-3">
        {video.status === "failed" && video.error && (
          <p className="text-xs text-red-300">{video.error}</p>
        )}

        <div className="flex flex-wrap gap-1.5">
          {video.isRealGeneration ? (
            <ComplianceBadge label="Commercial Use Approved" />
          ) : (
            <ComplianceBadge label="Demo Preview" />
          )}
          {video.aiDisclosureEnabled && (
            <ComplianceBadge label="Disclosure Ready" />
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <Button variant="ghost" className="!px-2.5 !py-1.5 text-xs" onClick={onPreview}>
            Preview
          </Button>
          <Button variant="ghost" className="!px-2.5 !py-1.5 text-xs" onClick={onEdit}>
            Edit
          </Button>
          <Button
            variant="ghost"
            className="!px-2.5 !py-1.5 text-xs"
            onClick={onRegenerate}
          >
            Regenerate
          </Button>
        </div>
      </div>
    </div>
  );
}

function EditVideoModal({
  video,
  onClose,
  onSave,
}: {
  video: GeneratedVideo | null;
  onClose: () => void;
  onSave: (patch: Partial<GeneratedVideo>) => void;
}) {
  return (
    <Modal open={!!video} onClose={onClose} title="Edit video">
      {video && (
        // key remounts the form per video so fields initialize from props.
        <EditVideoForm
          key={video.id}
          video={video}
          onCancel={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function EditVideoForm({
  video,
  onCancel,
  onSave,
}: {
  video: GeneratedVideo;
  onCancel: () => void;
  onSave: (patch: Partial<GeneratedVideo>) => void;
}) {
  const [caption, setCaption] = useState(video.caption);
  const [hashtags, setHashtags] = useState(video.hashtags.join(" "));
  const [disclosure, setDisclosure] = useState(video.aiDisclosureEnabled);

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Caption</span>
        <textarea
          rows={3}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Hashtags</span>
        <input
          value={hashtags}
          onChange={(e) => setHashtags(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        />
      </label>
      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={disclosure}
          onChange={(e) => setDisclosure(e.target.checked)}
          className="accent-accent"
        />
        Add AI-modified-content disclosure
      </label>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={() =>
            onSave({
              caption,
              hashtags: hashtags.split(/\s+/).filter(Boolean),
              aiDisclosureEnabled: disclosure,
            })
          }
        >
          Save changes
        </Button>
      </div>
    </div>
  );
}

function PreviewModal({
  video,
  onClose,
}: {
  video: GeneratedVideo | null;
  onClose: () => void;
}) {
  return (
    <Modal open={!!video} onClose={onClose} title={video?.personaUsername ?? "Preview"}>
      {video && (
        <div className="space-y-3">
          <div className="mx-auto aspect-[9/16] max-h-[60vh] w-full max-w-[300px] overflow-hidden rounded-xl bg-black">
            {video.status === "generated" && video.videoUrl ? (
              <video
                src={video.videoUrl}
                controls
                autoPlay
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full flex-col items-center justify-center gap-2 text-center"
                style={{
                  background: `linear-gradient(160deg, hsl(${video.personaHue} 60% 22%), hsl(${video.personaHue} 65% 10%))`,
                }}
              >
                <span className="font-display text-4xl font-bold opacity-50">
                  {video.personaName.charAt(0)}
                </span>
                <Badge tone="demo">Demo Preview — no real file</Badge>
              </div>
            )}
          </div>
          <p className="text-sm text-fg/90">{video.caption}</p>
          <p className="text-xs text-accent">{video.hashtags.join(" ")}</p>
        </div>
      )}
    </Modal>
  );
}

// Real, honest export: downloads a JSON content package (metadata only).
function exportContentPackage(videos: GeneratedVideo[]) {
  const pkg = {
    exportedAt: new Date().toISOString(),
    note: "UGScale content package. Demo previews are simulated and have no media file.",
    videos: videos.map((v) => ({
      persona: v.personaName,
      username: v.personaUsername,
      platform: v.platform,
      caption: v.caption,
      hashtags: v.hashtags,
      status: v.status,
      isRealGeneration: v.isRealGeneration,
      videoUrl: v.videoUrl ?? null,
      aiDisclosure: v.aiDisclosureEnabled,
    })),
  };
  const blob = new Blob([JSON.stringify(pkg, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ugscale-content-package-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
