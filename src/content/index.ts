import { en } from "./en";
import type { Lang } from "./types";

export type Content = typeof en;

const content: Record<Lang, Content> = { en };

export function getContent(lang: Lang = "en"): Content {
  return content[lang];
}
