#!/usr/bin/env node
// write-twins.mjs: runs after `next build` (postbuild). Writes the files AI
// systems read instead of the HTML: out/llms.txt (llmstxt.org format), and a
// Markdown twin of each case study, the CV and /now at the page's URL plus
// ".md". Everything comes from the content layer word for word; the script adds
// headings and layout, never claims. Like check-copy, it fails on an em dash.
// Exit codes: 0 written, 1 a check failed, 2 the script could not run.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
if (!existsSync(OUT)) {
  console.error("write-twins: out/ not found; run `next build` first");
  process.exit(2);
}

// The case studies in the site's order (src/content/en/index.ts). That index
// uses extensionless imports, which Node can't resolve, so the leaf modules
// load one by one.
const SLUGS = ["photo-shark", "parts-creator", "crypto-alerts", "flutter-cortex"];
const unlisted = readdirSync("src/content/en/work")
  .filter((f) => f.endsWith(".ts"))
  .map((f) => f.slice(0, -3))
  .filter((slug) => !SLUGS.includes(slug));
if (unlisted.length) {
  console.error(`write-twins: add ${unlisted.join(", ")} to SLUGS, in the site's order`);
  process.exit(1);
}

const load = (path) => import(new URL(`../src/${path}`, import.meta.url));
const [{ site, skimBar }, profile, { entries }, { cv }, { now }, { caseStudyUi: ui }, { seo }, { SITE_URL }, ...work] =
  await Promise.all([
    load("content/en/site.ts"),
    load("content/en/profile.ts"),
    load("content/en/entries.ts"),
    load("content/en/cv.ts"),
    load("content/en/now.ts"),
    load("content/en/ui.ts"),
    load("content/en/seo.ts"),
    load("lib/site-url.ts"),
    ...SLUGS.map((slug) => load(`content/en/work/${slug}.ts`)),
  ]);
const caseStudies = work.map((m) => Object.values(m)[0]);

const url = (path) => (path === "/" ? SITE_URL : new URL(path, SITE_URL).href);
const twin = (path) => `${url(path)}.md`;
const link = (label, href) => `[${label}](${href})`;
const list = (items) => [...items.map((i) => `- ${i}`), ""];
const paragraphs = (items) => items.flatMap((p) => [p, ""]);
const email = link(site.email, `mailto:${site.email}`);
// Every twin ends with whose page it is and where the HTML lives.
const footer = (path) => ["---", "", `${site.name} · ${site.role} · ${site.location}`, `<${url(path)}>`, ""];

// llms.txt: who, what, where the pages are, how to get in touch.
const llms = [
  `# ${site.name}`,
  "",
  `> ${site.meta.description}`,
  "",
  [site.role, site.location, site.workMode, skimBar.availability].join(" · "),
  "",
  site.intro,
  "",
  profile.about.paragraphs[0],
  "",
  `## ${seo.headings.pages}`,
  "",
  ...list([
    link(seo.pages.home, url("/")),
    `${link(seo.pages.cv, url("/cv"))}: ${cv.meta.description} (${link(seo.markdown, twin("/cv"))})`,
    `${link(seo.pages.now, url("/now"))}: ${now.meta.description} (${link(seo.markdown, twin("/now"))})`,
    link(seo.pages.colophon, url("/colophon")),
  ]),
  `## ${seo.headings.caseStudies}`,
  "",
  ...list(
    caseStudies.map((c) => {
      const path = `/work/${c.slug}`;
      return `${link(c.name, url(path))}: ${c.meta.description} (${link(seo.markdown, twin(path))})`;
    }),
  ),
  `## ${seo.headings.contact}`,
  "",
  ...list([`${skimBar.emailLabel}: ${email}`, link(site.linkedin.label, site.linkedin.href), link(site.github.label, site.github.href)]),
];

// A case study, in the page's order: header, TL;DR, Dig, Set (with the
// exploded view's layers), Spike, what I'd do differently, stack and links.
const caseStudyMd = (c) => {
  const sections = [
    [ui.dig, c.dig],
    [ui.set, c.set],
    [ui.spike, c.spike],
    [ui.hindsight, c.hindsight],
    // Unconfirmed reflections stay off the site, as on the page.
  ].filter(([, prose]) => !prose.proposed);
  return [
    `# ${c.name}`,
    "",
    c.kicker,
    "",
    [c.context, c.period, c.role, c.status].join(" · "),
    "",
    `## ${ui.tldr}`,
    "",
    ...list([`**${ui.problem}:** ${c.tldr.problem}`, `**${ui.role}:** ${c.tldr.role}`, `**${ui.outcome}:** ${c.tldr.outcome}`]),
    ...sections.flatMap(([label, prose]) => [
      `## ${label}`,
      "",
      ...paragraphs(prose.paragraphs),
      ...(prose.points ? list(prose.points) : []),
      ...(prose === c.set
        ? [`### ${ui.drawing}`, "", ...c.exploded.layers.map((l, i) => `${i + 1}. ${l.name}: ${l.detail}`), "", c.exploded.callout, ""]
        : []),
    ]),
    `## ${ui.stack}`,
    "",
    c.stack.join(", "),
    "",
    ...(c.links.length ? [`## ${ui.links}`, "", ...list(c.links.map((l) => link(l.label, l.href)))] : []),
    ...footer(`/work/${c.slug}`),
  ];
};

// The CV: cv.ts plus the experience, entries and case studies it renders from.
const cvMd = [
  `# ${site.name}`,
  "",
  [site.role, site.location, site.workMode].join(" · "),
  "",
  [email, link(site.linkedin.label, site.linkedin.href), link(site.github.label, site.github.href)].join(" · "),
  "",
  link(cv.pdf.label, url(cv.pdf.href)),
  "",
  cv.summary,
  "",
  `## ${seo.headings.experience}`,
  "",
  ...profile.experience.flatMap((r) => [
    `### ${r.title}, ${r.company}`,
    "",
    `${r.period} · ${r.place}`,
    "",
    r.summary,
    "",
    ...list(r.highlights),
  ]),
  `## ${seo.headings.projects}`,
  "",
  ...caseStudies.flatMap((c) => [
    `### ${c.name}`,
    "",
    c.kicker,
    "",
    [c.context, c.period, c.role].join(" · "),
    "",
    c.tldr.outcome,
    "",
    `${ui.stack}: ${c.stack.join(", ")}`,
    "",
    link(ui.readCaseStudy, url(`/work/${c.slug}`)),
    "",
  ]),
  ...entries.flatMap((e) => [
    `### ${e.name}`,
    "",
    e.kicker,
    "",
    [e.context, e.period, e.role].join(" · "),
    "",
    e.summary,
    "",
    ...list(e.highlights),
    `${ui.stack}: ${e.stack.join(", ")}`,
    "",
    ...(e.links.length ? list(e.links.map((l) => link(l.label, l.href))) : []),
  ]),
  `## ${seo.headings.skills}`,
  "",
  ...list(cv.skills.map((g) => `**${g.name}:** ${g.items.join(", ")}`)),
  cv.alsoUsed,
  "",
  `## ${seo.headings.languages}`,
  "",
  ...list(cv.languages.map((l) => `${l.name}: ${l.level}`)),
  `## ${seo.headings.education}`,
  "",
  ...list(cv.education.map((e) => `**${e.degree}**, ${e.school}, ${e.period}${e.note ? `. ${e.note}` : ""}`)),
  `## ${seo.headings.courses}`,
  "",
  ...list(
    profile.certifications.map(
      (c) => `${c.name}, ${c.issuer}${c.issued ? `, ${c.issued}` : ""}${c.verify ? ` (${link(c.verify.label, c.verify.href)})` : ""}`,
    ),
  ),
  ...footer("/cv"),
];

const nowMd = [
  `# ${seo.pages.now}`,
  "",
  `${seo.updated} ${now.updated}`,
  "",
  now.intro,
  "",
  ...now.focus.flatMap((f) => [`## ${f.title}`, "", ...(f.status ? [f.status, ""] : []), f.detail, ""]),
  `## ${seo.headings.openTo}`,
  "",
  now.openTo,
  "",
  ...footer("/now"),
];

const files = new Map([
  ["llms.txt", llms],
  ...caseStudies.map((c) => [join("work", `${c.slug}.md`), caseStudyMd(c)]),
  ["cv.md", cvMd],
  ["now.md", nowMd],
]);

// Built from its code point, so this file never contains the character itself.
const EM_DASH = String.fromCodePoint(0x2014);
const problems = [];
for (const [file, lines] of files) {
  const text = lines.join("\n");
  if (text.includes(EM_DASH)) problems.push(`${file}: em dash`);
  if (/\bundefined\b|\[object Object\]/.test(text)) problems.push(`${file}: a value is missing`);
}
if (problems.length) {
  console.error(`write-twins: ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

for (const [file, lines] of files) writeFileSync(join(OUT, file), lines.join("\n"));
console.log(`write-twins: ${[...files.keys()].map((f) => `out/${f}`).join(", ")}`);
