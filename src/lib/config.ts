// Dev convenience flags.
//
// MOCK_GENERATION: when on, the connected persona's "generation" skips the real
// fal.ai calls (Nano Banana Pro + Kling) and instead uses a stored sample video
// as the generated result — so you don't burn tokens while iterating on the UI.
// Your uploaded performance still plays on the left of the before/after; the
// stored sample plays on the right.
//
// Enable it in `.env.local`:
//   NEXT_PUBLIC_MOCK_GENERATION=1
// Optionally point at a different file (must live under /public):
//   NEXT_PUBLIC_MOCK_GENERATED_VIDEO=/samples/generated.mp4
//
// NEXT_PUBLIC_* vars are read at dev-server start — restart `npm run dev` after
// changing them.

export const MOCK_GENERATION =
  process.env.NEXT_PUBLIC_MOCK_GENERATION === "1";

export const MOCK_GENERATED_VIDEO =
  process.env.NEXT_PUBLIC_MOCK_GENERATED_VIDEO || "/samples/generated.mp4";
