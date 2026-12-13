import type { Metadata } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { THEME_FLAG } from "@/components/ThemeSwitch";
import { getContent } from "@/content";
import { SITE_URL, openGraphBase } from "@/lib/seo";
import "./globals.css";

const { site } = getContent();

// The two variable fonts (DESIGN.md, section 3), subset by
// scripts/subset-fonts.py. `optional` never swaps a face in after the first
// paint, so a font can't shift the layout (CONSTRAINTS.md, Fonts).
const display = localFont({
  src: "./fonts/tilt-warp.woff2",
  variable: "--f-display-face",
  display: "optional",
  weight: "400",
  adjustFontFallback: false,
});
const text = localFont({
  src: "./fonts/atkinson-next.woff2",
  variable: "--f-text-face",
  display: "optional",
  weight: "400 800",
});

// Every route inherits this unless it sets its own. "./" resolves against each
// route's own path, so a page without its own canonical or og:url still points
// at itself, never at the home page. og:title and og:description are left out
// on purpose: Next.js fills them from each route's own title and description.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: site.meta.title,
  description: site.meta.description,
  alternates: { canonical: "./" },
  openGraph: { ...openGraphBase(), type: "website", url: "./" },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Inline scripts set <html>'s theme (every page) and the world's classes
    // (the home page) before the first paint, so React must not fight them.
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_FLAG }} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
