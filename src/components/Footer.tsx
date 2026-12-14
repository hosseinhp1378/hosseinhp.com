import Link from "next/link";
import { QuickMenu } from "@/components/QuickMenu";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { getContent } from "@/content";
import { sitePages } from "@/lib/seo";

// The footer (DESIGN.md, section 10): who built the site, the colophon, the
// Quick menu's button and the theme.
export function Footer() {
  const { homeUi: ui, quickMenu, skimBar, site, world, caseStudies } = getContent();
  // a case study is found by its kind of page too, and by its line
  const words = Object.fromEntries(caseStudies.map((c) => [`/work/${c.slug}`, `${quickMenu.workWords} ${c.kicker}`]));
  return (
    <footer className="foot">
      <p>
        <Link href="/work/how-i-built-this">{ui.footerBuilt}</Link>
      </p>
      <p>
        <Link href="/colophon">{ui.footerColophon}</Link>
      </p>
      <QuickMenu
        labels={{ ...quickMenu, close: ui.close, copy: skimBar.copyLabel, copied: skimBar.copiedLabel, copyFailed: skimBar.copyFailedLabel }}
        places={world.places.map((p) => ({ id: p.id, label: p.heading, words: p.name }))}
        pages={sitePages()
          .filter((p) => p.href !== "/")
          .map((p) => ({ ...p, words: words[p.href] }))}
        email={site.email}
      />
      <ThemeSwitch labels={{ group: ui.theme, auto: ui.themeAuto, light: ui.themeLight, dark: ui.themeDark }} />
    </footer>
  );
}
