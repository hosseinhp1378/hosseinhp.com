import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site. Next.js 16.5 doesn't support Cache Components or
  // Partial Prefetching with static export, so the create-next-app
  // defaults for both stay off.
  output: "export",
};

export default nextConfig;
