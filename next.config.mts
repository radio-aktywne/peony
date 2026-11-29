import type { NextConfig } from "next";

import { withPayload } from "@payloadcms/next/withPayload";

export default withPayload({
  // Disable in-memory caching
  cacheMaxMemorySize: 0,

  // Disable on-screen indicator during development
  devIndicators: false,

  // Change default build directory
  distDir: "build",

  // Don't bundle packages used only on the server side
  serverExternalPackages: ["zod-config"],
} satisfies NextConfig);
