# Sample videos

Two optional clips power the demo without spending fal tokens:

```
public/samples/generated.mp4   <- the "after" (generated result)
public/samples/original.mp4    <- the "before" (your original performance)
```

- **`generated.mp4`** — used as the connected persona's generated result in mock
  mode, and as the main looping clip in the home-page hero.
- **`original.mp4`** — shown dimmed behind-left of the hero clip as the "Before"
  in the before → after hint. If it's missing, that frame shows a gradient
  placeholder instead. Vertical (9:16) looks best.

Then enable mock mode in `.env.local` and restart the dev server:

```bash
NEXT_PUBLIC_MOCK_GENERATION=1
npm run dev
```

With mock mode on:

- Upload any performance video in **Create** (this stays local — free).
- Click **Generate Video**. The progress UI plays, then the before/after shows
  **your uploaded video on the left** and **`generated.mp4` on the right** — no
  fal tokens spent.

A vertical (9:16) clip looks best, since the before/after crops to 9:16. To use
a different path/name, set `NEXT_PUBLIC_MOCK_GENERATED_VIDEO=/samples/your.mp4`.

Turn it off (real generation) by removing `NEXT_PUBLIC_MOCK_GENERATION` and
restarting.
