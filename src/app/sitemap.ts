import type { MetadataRoute } from "next";
import { absoluteUrl, sitePaths } from "@/lib/seo";

// output: 'export' writes out/sitemap.xml at build time, and requires the
// route to be marked static.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // No lastModified: the content carries no modification dates, and a build
  // timestamp isn't one.
  return sitePaths().map((path) => ({ url: absoluteUrl(path) }));
}
