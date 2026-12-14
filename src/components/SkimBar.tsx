import Link from "next/link";
import { BarHeight } from "@/components/BarHeight";
import { CopyEmail } from "@/components/CopyEmail";
import { Mark } from "@/components/Mark";
import { MapControl } from "@/components/world/MapControl";
import { getContent } from "@/content";

type Props = {
  /** On the home page the mark and the name lead to the intro; elsewhere, home. */
  home?: boolean;
  /** The place in the day the page belongs to (0 home to 3 the door): the mark's orange dot sits there. */
  at?: number;
};

// The skim bar (DESIGN.md, section 10), on every page: who, where, the
// availability, email, CV and the map, readable with no interaction. On the
// home page the mark and the name lead to the intro; elsewhere, home.
export function SkimBar({ home = false, at = 0 }: Props) {
  const { site, skimBar, homeUi: ui, cv, world } = getContent();
  const copyLabels = { copy: skimBar.copyLabel, copied: skimBar.copiedLabel, failed: skimBar.copyFailedLabel, short: ui.copy };
  const who = (
    <>
      <Mark className="mark" at={at} />
      <span className="who">
        <span className="name">{site.name}</span>
        <span className="role">{site.role}</span>
      </span>
    </>
  );

  return (
    <header className="bar" id="bar">
      <div className="bar-in">
        {home ? (
          <a className="id" href="#top-intro">
            {who}
          </a>
        ) : (
          <Link className="id" href="/">
            {who}
          </Link>
        )}
        <p className="headline">{site.headline}</p>
        <div className="meta">
          <p>
            {site.location} · {site.workMode}
          </p>
          <p className="avail">{skimBar.availability}</p>
        </div>
        <div className="act">
          <a className="btn btn-accent" href={`mailto:${site.email}`}>
            {skimBar.emailLabel}
            <span className="a11y-only">: {site.email}</span>
          </a>
          <CopyEmail email={site.email} labels={copyLabels} className="btn" />
          <a className="btn" href={cv.pdf.href}>
            {skimBar.cvLabel}
          </a>
          {home ? (
            <MapControl
              labels={{
                label: world.map.label,
                open: world.map.open,
                close: world.map.close,
                closeShort: ui.close,
                title: world.name,
                youAreHere: world.map.youAreHere,
                usuallyHere: world.map.usuallyHere,
              }}
              places={world.places.map((p) => ({ id: p.id, heading: p.heading }))}
            />
          ) : (
            <Link className="btn" href="/#map">
              {skimBar.mapLabel}
            </Link>
          )}
        </div>
      </div>
      <BarHeight />
    </header>
  );
}
