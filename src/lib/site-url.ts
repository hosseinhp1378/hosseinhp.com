// The production origin. Metadata, the sitemap, robots.txt, the JSON-LD and
// llms.txt build absolute URLs from it. A leaf module with no imports, so the
// scripts in scripts/ can load it through Node's type stripping too.
export const SITE_URL = "https://hosseinhp.com";
