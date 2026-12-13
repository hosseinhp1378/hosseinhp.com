import Link from "next/link";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { getContent } from "@/content";

// The footer (DESIGN.md, section 10): who built the site, the colophon, and
// the theme.
export function Footer() {
  const { homeUi: ui } = getContent();
  return (
    <footer className="foot">
      <p>{ui.footerBuilt}</p>
      <p>
        <Link href="/colophon">{ui.footerColophon}</Link>
      </p>
      <ThemeSwitch labels={{ group: ui.theme, auto: ui.themeAuto, light: ui.themeLight, dark: ui.themeDark }} />
    </footer>
  );
}
