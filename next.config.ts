import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site. Next.js 16.5 doesn't support Cache Components or
  // Partial Prefetching with static export, so the create-next-app
  // defaults for both stay off.
  output: "export",
  // Source maps for the browser's code, so a bug on a real phone gives a
  // readable stack trace (Lighthouse's valid-source-maps). The site's code is
  // meant to be public, and no secret is ever in client code (CONSTRAINTS.md).
  productionBrowserSourceMaps: true,
};

export default nextConfig;
