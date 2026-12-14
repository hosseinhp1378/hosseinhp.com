import { cv } from "./cv";
import { entries } from "./entries";
import { now } from "./now";
import { hardProblems, lessons } from "./hard-problems";
import { about, certifications, experience, journey } from "./profile";
import { results, site, skimBar } from "./site";
import { caseStudyUi, homeUi, quickMenu } from "./ui";
import { cryptoAlerts } from "./work/crypto-alerts";
import { flutterCortex } from "./work/flutter-cortex";
import { howIBuiltThis } from "./work/how-i-built-this";
import { partsCreator } from "./work/parts-creator";
import { photoShark } from "./work/photo-shark";
import { world } from "./world";

export const en = {
  site,
  world,
  skimBar,
  results,
  hardProblems,
  lessons,
  caseStudies: [photoShark, partsCreator, cryptoAlerts, flutterCortex, howIBuiltThis],
  entries,
  experience,
  journey,
  about,
  certifications,
  now,
  cv,
  caseStudyUi,
  homeUi,
  quickMenu,
};
