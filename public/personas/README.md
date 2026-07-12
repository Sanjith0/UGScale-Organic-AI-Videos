# Persona photos

Optional photos for the creator network, named by each persona `id` from
`src/lib/personas.ts`. Missing photos render as gradient placeholder tiles, so
the app works without any of these.

```
public/personas/connected.jpg     <- REAL. Enables real generation.
public/personas/alex-carter.jpg    (demo persona avatar, optional)
public/personas/maya-chen.jpg
public/personas/jordan-brooks.jpg
public/personas/marcus-reed.jpg
public/personas/sofia-reyes.jpg
```

## `connected.jpg` is special

The **connected** persona is the only one wired to the real generation backend
(Nano Banana Pro + Kling V3). Drop a real photo at `public/personas/connected.jpg`
to enable end-to-end real generation. Without it, the connected persona reports
a clear "missing reference image" state and the rest of the app still runs as a
simulated demo.

## Requirements (from fal / Kling)

- Format: **jpg / jpeg / png** (name them `.jpg` to match the manifest).
- Size: **≥300px** on each side, **≤50 MB**.
- Aspect ratio between **1:2.5 and 2.5:1**.
- One clear, well-lit person, ideally full or upper body facing the camera.

Demo persona avatars are cosmetic only — they never touch the backend.
