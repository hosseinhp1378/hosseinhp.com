import { cv } from "./cv";
import { entries } from "./entries";
import { now } from "./now";
import { about, certifications, experience, transfer } from "./profile";
import { concedes, shots } from "./shots";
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
  shots,
  concedes,
  caseStudies: [photoShark, partsCreator, cryptoAlerts, flutterCortex],
  entries,
  experience,
  transfer,
  about,
  certifications,
  now,
  cv,
  caseStudyUi,
  homeUi,
};
