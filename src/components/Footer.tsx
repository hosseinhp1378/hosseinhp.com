import Link from "next/link";
import { QuickMenu } from "@/components/QuickMenu";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { getContent } from "@/content";
import { notFound } from "@/content/en/pages";
import { sitePages } from "@/lib/seo";

// The footer (DESIGN.md, section 10): who built the site, plain links to the
// pages no other link reaches (the bar's CV button is the PDF), the Quick
// menu's button and the theme.
export function Footer() {
  const { homeUi: ui, quickMenu, skimBar, site, world, caseStudies } = getContent();
  // a case study is found by its kind of page too, and by its line
  const words = Object.fromEntries(caseStudies.map((c) => [`/work/${c.slug}`, `${quickMenu.workWords} ${c.kicker}`]));
  return (
    <footer className="foot">
      <p>
        <Link href="/work/how-i-built-this">{ui.footerBuilt}</Link>
      </p>
      <nav aria-label={quickMenu.pages}>
        <ul>
          <li>
            <Link href="/cv">{notFound.rooms.cv}</Link>
          </li>
          <li>
            <Link href="/now">{notFound.rooms.now}</Link>
          </li>
          <li>
            <Link href="/colophon">{ui.footerColophon}</Link>
          </li>
        </ul>
      </nav>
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
