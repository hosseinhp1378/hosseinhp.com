import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// output: 'export' writes out/robots.txt at build time, and requires the route
// to be marked static.
export const dynamic = "force-static";

// Everything is open. The AI crawlers are named so the policy is stated, not
// assumed: the search crawlers that cite pages in answers, and the training
// crawlers, which the owner chose to allow.
const AI_SEARCH = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"];
const AI_TRAINING = ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: [...AI_SEARCH, ...AI_TRAINING], allow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
