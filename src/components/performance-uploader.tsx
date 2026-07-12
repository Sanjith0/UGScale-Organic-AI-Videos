"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { useWorkspace } from "./workspace";
import { readVideoDuration } from "@/lib/generation";
import { Button, ErrorState, Sparkle } from "./ui";

const MAX_BYTES = 200 * 1024 * 1024; // 200 MB
const ACCEPTED = ["video/mp4", "video/quicktime", "video/webm", "video/x-m4v"];

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
function formatDuration(sec: number) {
  if (!sec) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PerformanceUploader() {
  const { performance, setPerformance, clearPerformance } = useWorkspace();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<"idle" | "reading" | "ready" | "error">(
    performance ? "ready" : "idle"
  );
  const [error, setError] = useState<string | null>(null);

  const ingest = useCallback(
    async (file: File | undefined) => {
      setError(null);
      if (!file) return;
      if (!file.type.startsWith("video/") && !ACCEPTED.includes(file.type)) {
        setStatus("error");
        setError(`Unsupported format "${file.type || "unknown"}". Upload an MP4, MOV, or WebM video.`);
        return;
      }
      if (file.size > MAX_BYTES) {
        setStatus("error");
        setError(`That file is ${formatSize(file.size)}. The limit is ${formatSize(MAX_BYTES)}.`);
        return;
      }
      setStatus("reading");
      try {
        const url = URL.createObjectURL(file);
        const duration = await readVideoDuration(file);
        if (!duration) {
          // Not fatal — some valid files omit metadata — but flag it.
          setError("Couldn't read video duration. The file may still work, but check it plays below.");
        }
        setPerformance({
          file,
          url,
          name: file.name,
          size: file.size,
          duration,
        });
        setStatus("ready");
      } catch {
        setStatus("error");
        setError("This video's metadata could not be read. Try a different file.");
      }
    },
    [setPerformance]
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    ingest(e.dataTransfer.files?.[0]);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => ingest(e.target.files?.[0] ?? undefined)}
      />

      {performance && status !== "error" ? (
        <div className="space-y-4">
          <video
            key={performance.url}
            src={performance.url}
            controls
            playsInline
            className="max-h-[420px] w-full rounded-xl bg-black object-contain"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Meta label="File name" value={performance.name} truncate />
            <Meta label="Duration" value={formatDuration(performance.duration)} />
            <Meta label="File size" value={formatSize(performance.size)} />
            <Meta
              label="Status"
              value={status === "reading" ? "Reading…" : "Ready"}
              tone={status === "ready" ? "ok" : "muted"}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => inputRef.current?.click()}>
              Replace video
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                clearPerformance();
                setStatus("idle");
              }}
            >
              Remove video
            </Button>
          </div>
          {error && (
            <p className="text-xs text-amber-300">{error}</p>
          )}
        </div>
      ) : (
        <>
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") && inputRef.current?.click()
            }
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed text-center transition ${
              dragging
                ? "border-accent bg-accent/5"
                : "border-border hover:border-accent/60"
            }`}
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent">
              <Sparkle size={22} />
            </span>
            <span className="font-medium">
              {status === "reading"
                ? "Reading video…"
                : "Drag & drop your performance, or click to browse"}
            </span>
            <span className="max-w-sm text-xs text-faint">
              MP4, MOV, or WebM up to 200 MB. One clear subject, opening on-pose.
            </span>
          </div>
          {error && (
            <div className="mt-4">
              <ErrorState message={error} onRetry={() => inputRef.current?.click()} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Meta({
  label,
  value,
  truncate,
  tone = "muted",
}: {
  label: string;
  value: string;
  truncate?: boolean;
  tone?: "ok" | "muted";
}) {
  return (
    <div className="rounded-xl border border-border-soft bg-bg/40 px-3 py-2.5">
      <div className="text-[11px] uppercase tracking-wide text-faint">{label}</div>
      <div
        className={`mt-0.5 text-sm font-medium ${truncate ? "truncate" : ""} ${
          tone === "ok" ? "text-emerald-300" : "text-fg"
        }`}
        title={value}
      >
        {value}
      </div>
    </div>
  );
}
