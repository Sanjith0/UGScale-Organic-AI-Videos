// REAL generation backend integration. This preserves the existing working
// pipeline: fal storage upload -> Nano Banana Pro composite -> Kling V3 motion
// control. Only the connected persona uses these functions.

import { fal } from "@/lib/fal";

const KLING_ENDPOINT = "fal-ai/kling-video/v3/standard/motion-control";
const NANO_ENDPOINT = "fal-ai/nano-banana-pro/edit";
const PREPROCESS_PROMPT =
  "Replace the entire person in the first photo with the entire person in the second photo. " +
  "Maintain the same pose, framing, background, lighting, and camera angle as the first photo.";

type KlingResult = { video?: { url: string } };
type NanoResult = { images?: { url: string }[] };

/** First frame of a video file as a PNG blob, entirely client-side. */
export async function extractFirstFrame(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = url;
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("Could not load video"));
    });
    await new Promise<void>((resolve, reject) => {
      video.onseeked = () => resolve();
      video.onerror = () => reject(new Error("Could not seek video"));
      video.currentTime = Math.min(0.033, video.duration || 0.033);
    });
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Frame encode failed"))),
        "image/png"
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Reads a video File's duration (seconds) without uploading it. */
export function readVideoDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const d = Number.isFinite(video.duration) ? video.duration : 0;
      URL.revokeObjectURL(url);
      resolve(d);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    video.src = url;
  });
}

/** Uploads the performance video + its first frame to fal storage once. */
export async function uploadPerformance(
  file: File
): Promise<{ videoUrl: string; frameUrl: string }> {
  const videoUrl = await fal.storage.upload(file);
  const frameBlob = await extractFirstFrame(file);
  const frameUrl = await fal.storage.upload(
    new File([frameBlob], "first-frame.png", { type: "image/png" })
  );
  return { videoUrl, frameUrl };
}

/** Fetches the connected persona's stored reference photo and uploads it. */
export async function uploadReferenceImage(path: string): Promise<string> {
  const res = await fetch(path);
  const contentType = res.headers.get("content-type") ?? "";
  if (!res.ok || !contentType.startsWith("image")) {
    throw new Error(
      `Missing reference image at ${path}. Add a photo there to enable real generation.`
    );
  }
  const blob = await res.blob();
  return fal.storage.upload(
    new File([blob], "reference.jpg", { type: blob.type || "image/jpeg" })
  );
}

/**
 * Runs the real generation for the connected persona: composite the reference
 * into the performance's opening frame, then animate it with the performance.
 * Returns the generated video URL.
 */
export async function generateRealVideo(opts: {
  frameUrl: string;
  videoUrl: string;
  referenceImageUrl: string;
  orientation?: "video" | "image";
  keepAudio?: boolean;
}): Promise<string> {
  const edit = await fal.subscribe(NANO_ENDPOINT, {
    input: {
      prompt: PREPROCESS_PROMPT,
      image_urls: [opts.frameUrl, opts.referenceImageUrl],
    },
  });
  const composed = (edit.data as NanoResult).images?.[0]?.url;
  if (!composed) throw new Error("Compositing returned no image");

  const out = await fal.subscribe(KLING_ENDPOINT, {
    input: {
      image_url: composed,
      video_url: opts.videoUrl,
      character_orientation: opts.orientation ?? "video",
      keep_original_sound: opts.keepAudio ?? true,
    },
    logs: true,
  });
  const url = (out.data as KlingResult).video?.url;
  if (!url) throw new Error("No video returned");
  return url;
}
