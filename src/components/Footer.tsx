import Link from "next/link";
import { getContent } from "@/content";

export function Footer() {
  const { homeUi } = getContent();
  return (
    <footer>
      <p>
        <Link href="/colophon">{homeUi.footerColophon}</Link> · {homeUi.footerBuilt}
      </p>
    </footer>
  );
}
