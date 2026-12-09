import { existsSync, readFileSync } from "node:fs";
import { SITE_URL } from "../src/lib/site-url";

/** Every route in the built sitemap, as a path. */
export function routes(): string[] {
  const file = "out/sitemap.xml";
  if (!existsSync(file)) throw new Error("out/sitemap.xml not found: run `npm run build` first");
  const locs = [...readFileSync(file, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return locs.map((u) => u.replace(SITE_URL, "") || "/");
}

/** Whitespace-insensitive text, for comparing copy with what a page renders. */
export const squash = (s: string) => s.replace(/\s+/g, " ").trim();
