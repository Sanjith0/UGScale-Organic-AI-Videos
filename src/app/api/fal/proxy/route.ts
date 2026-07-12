import { createRouteHandler } from "@fal-ai/server-proxy/nextjs";

export const { GET, POST, PUT } = createRouteHandler({
  allowedEndpoints: [
    "fal-ai/kling-video/v3/standard/motion-control",
    "fal-ai/kling-video/v3/pro/motion-control",
    "fal-ai/nano-banana-pro/edit",
  ],
});
