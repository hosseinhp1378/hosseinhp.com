import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { getContent } from "@/content";
import { SITE_URL, openGraphBase } from "@/lib/seo";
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
  openGraph: { ...openGraphBase(), type: "website", url: "./" },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        {children}
        <Footer />
      </body>
    </html>
  );
}
