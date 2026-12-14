import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { fontVariables } from "./fonts";
import { THEME_FLAG } from "@/lib/flags";
import { getContent } from "@/content";
import { SITE_URL, openGraphBase, shareImage } from "@/lib/seo";
import "./globals.css";

const { site } = getContent();


// Every route inherits this unless it sets its own. "./" resolves against each
// route's own path, so a page without its own canonical or og:url still points
// at itself, never at the home page. og:title and og:description are left out
// on purpose: Next.js fills them from each route's own title and description.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: site.meta.title,
  description: site.meta.description,
  alternates: { canonical: "./" },
  openGraph: { ...openGraphBase(), type: "website", url: "./", images: shareImage("home", site.name, "desk") },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Inline scripts set <html>'s theme (every page) and the world's classes
    // (the home page) before the first paint, so React must not fight them.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_FLAG }} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
