import { cv } from "./cv";
import { entries } from "./entries";
import { now } from "./now";
import { hardProblems, lessons } from "./hard-problems";
import { about, certifications, experience, journey } from "./profile";
import { site, skimBar, stats } from "./site";
import { caseStudyUi, homeUi } from "./ui";
import { cryptoAlerts } from "./work/crypto-alerts";
import { flutterCortex } from "./work/flutter-cortex";
import { partsCreator } from "./work/parts-creator";
import { photoShark } from "./work/photo-shark";

// The meta case study, "How I built this site", is written from BUILD_LOG.md
// in Phase 5 and joins the list then.
export const en = {
  site,
  skimBar,
  stats,
  hardProblems,
  lessons,
  caseStudies: [photoShark, partsCreator, cryptoAlerts, flutterCortex],
  entries,
  experience,
  journey,
  about,
  certifications,
  now,
  cv,
  caseStudyUi,
  homeUi,
};
