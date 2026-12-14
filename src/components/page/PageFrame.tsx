import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { SkimBar } from "@/components/SkimBar";
import { pageFrame } from "@/content/en/pages";
import { toIsoDate } from "@/lib/dates";

type FrameProps = {
  /** The id of the element the skip link lands on. */
  skipTo: string;
  skipLabel: string;
  /** The place in the day the page belongs to (0 home to 3 the door), for the mark's orange dot. */
  at?: number;
  /** How far the page's headings turn, like the place it belongs to (DESIGN.md, section 3). */
  turn?: number;
  /** Leave out the link home, for a page that lists home itself. */
  noBack?: boolean;
  children: ReactNode;
};

// The frame every page but the home page shares: a skip link, the skim bar and
// the way back home.
export function PageFrame({ skipTo, skipLabel, at = 0, turn = 0, noBack = false, children }: FrameProps) {
  return (
    <>
      <a className="skip-link" href={`#${skipTo}`}>
        {skipLabel}
      </a>
      <SkimBar at={at} />
      <main className="page" style={{ "--yr": turn } as CSSProperties}>
        {!noBack && (
          <Link className="back" href="/">
            {pageFrame.backHome}
          </Link>
        )}
        {children}
      </main>
    </>
  );
}

type SectionProps = {
  id: string;
  heading: string;
  children: ReactNode;
};

export function PageSection({ id, heading, children }: SectionProps) {
  return (
    // a plain section: its heading marks it, and the page keeps few landmarks
    <section id={id}>
      <h2 id={`${id}-heading`}>{heading}</h2>
      {children}
    </section>
  );
}

/** A date from the copy, machine-readable when its form allows. */
export function DateText({ text }: { text: string }) {
  const iso = toIsoDate(text);
  return iso ? <time dateTime={iso}>{text}</time> : <>{text}</>;
}
