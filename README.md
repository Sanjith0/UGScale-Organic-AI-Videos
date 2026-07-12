# UGScale — One performance. An entire creator network.

UGScale turns one authentic human performance into videos across personas,
accounts, and platforms. The original performance stays the foundation — motion,
timing, gestures, audio, delivery — while the AI layer changes the visible
persona.

> Real performance → persona transformation → persistent creator network.

This repository is a **polished proof of concept**. One persona is wired to the
real generation backend; the rest of the network (multi-persona generation,
multi-account distribution, analytics) is represented as a convincing,
clearly-labeled simulation.

## Real vs. simulated

**Real (uses the existing backend — fal.ai):**

- Uploading one performance video (`PerformanceUploader`).
- The connected persona's generation: first-frame extraction → Nano Banana Pro
  composite → Kling V3 motion control (`src/lib/generation.ts`, unchanged
  pipeline behavior).
- Exporting a content package (downloads a real JSON metadata file).

**Simulated (clearly labeled "Demo", isolated in `src/lib/mock-services.ts`):**

- Generation for the 5 demo personas.
- Multi-platform / multi-account distribution and "posting" (always reports
  **0 public posts created** — no proxy or account is ever contacted).
- Dashboard metrics, campaigns, and analytics (`src/lib/demo.ts`).

The connected persona is backed by a stored reference photo at
`public/personas/connected.jpg`. Add one to enable end-to-end real generation;
without it, the connected persona reports a clear "missing reference image"
state and everything else still runs.

## Setup

1. fal.ai key at https://fal.ai/dashboard/keys, then:
   ```bash
   cp .env.local.example .env.local   # set FAL_KEY=...
   ```
2. (Optional, for real generation) add `public/personas/connected.jpg`.
3. Install & run:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000

## Primary flow

`Dashboard → Create → (Upload Performance → Choose Creator Network → Generate) →
Generated Creator Network → Distribute (simulated)`.

## Architecture

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, Tailwind v4.
- **State:** a single client context, `WorkspaceProvider`
  (`src/components/workspace.tsx`), shared across routes for the performance,
  persona selection, and generated videos.
- **Real backend:** `src/lib/fal.ts` + `src/app/api/fal/proxy/route.ts` keep
  `FAL_KEY` server-side; `src/lib/generation.ts` holds the preserved pipeline.
- **Mock boundary:** `src/lib/mock-services.ts` (simulated generation +
  distribution) and `src/lib/demo.ts` (demo data) are the only sources of
  simulated behavior.
- **Routes:** `/`, `/create`, `/generated`, `/creator-network`, `/campaigns`,
  `/distribution`, `/analytics`, `/settings`.

## Verify

```bash
npx tsc --noEmit   # types
npx eslint src     # lint
npm run build      # production build
```
