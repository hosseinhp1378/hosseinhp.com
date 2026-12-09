import { CaseStudyJsonLd } from "@/components/seo/JsonLd";

// Puts the case study's JSON-LD next to the page, so page.tsx keeps only the
// page itself.
export default async function CaseStudyLayout({ children, params }: LayoutProps<"/work/[slug]">) {
  const { slug } = await params;
  return (
    <>
      <CaseStudyJsonLd slug={slug} />
      {children}
    </>
  );
}
