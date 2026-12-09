import Link from "next/link";
import type { ReactNode } from "react";
import { pageFrame } from "@/content/en/pages";
import { toIsoDate } from "@/lib/dates";

type FrameProps = {
  /** The id of the element the skip link lands on. */
  skipTo: string;
  skipLabel: string;
  children: ReactNode;
};

// The frame /cv, /now and /colophon share with the case-study pages: a skip
// link and the way back home.
export function PageFrame({ skipTo, skipLabel, children }: FrameProps) {
  return (
    <>
      <a className="skip-link" href={`#${skipTo}`}>
        {skipLabel}
      </a>
      <main>
        <Link href="/">{pageFrame.backHome}</Link>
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
    <section id={id} aria-labelledby={`${id}-heading`}>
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
