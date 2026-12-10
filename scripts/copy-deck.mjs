#!/usr/bin/env node
// copy-deck.mjs: renders the content layer into one Markdown file for review,
// so the owner reads exactly what the site will say. Output goes to .private/,
// because the deck includes fact-base line references.
// Marks: [new] on any string that isn't in the copy the owner approved on
// 2026-12-08 (read from the build-1 branch), and ⚑ on numbers recorded in the
// fact base but never published before.
// Exit codes: 0 written, 2 the deck could not be built.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import ts from "typescript";

const load = (path) => import(new URL(`../src/content/${path}`, import.meta.url));
const [
  { site, skimBar, results },
  { world },
  { hardProblems, lessons },
  { entries },
  profile,
  { now },
  { cv },
  { caseStudyUi: ui, homeUi },
  { colophon, notFound },
  { facts },
  { props },
  ...work
] = await Promise.all([
  load("en/site.ts"),
  load("en/world.ts"),
  load("en/hard-problems.ts"),
  load("en/entries.ts"),
  load("en/profile.ts"),
  load("en/now.ts"),
  load("en/cv.ts"),
  load("en/ui.ts"),
  load("en/pages.ts"),
  load("facts.ts"),
  load("props.ts"),
  load("en/work/photo-shark.ts"),
  load("en/work/parts-creator.ts"),
  load("en/work/crypto-alerts.ts"),
  load("en/work/flutter-cortex.ts"),
]);
const caseStudies = work.map((m) => Object.values(m)[0]);

// The approved copy: every string literal in build-1's content files.
const squash = (s) => s.replace(/\s+/g, " ").trim();
const approved = new Set();
try {
  const files = execFileSync("git", ["ls-tree", "-r", "--name-only", "build-1", "src/content/en"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => f.endsWith(".ts"));
  for (const file of files) {
    const source = ts.createSourceFile(file, execFileSync("git", ["show", `build-1:${file}`], { encoding: "utf8" }), ts.ScriptTarget.Latest, true);
    const visit = (node) => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) approved.add(squash(node.text));
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
} catch (e) {
  console.error(`copy deck: could not read the approved copy from build-1: ${e.message}`);
  process.exit(2);
}
const n = (text) => (approved.has(squash(text)) ? text : `${text} **[new]**`);

// Flag forms that only "facts"-status entries use, so shared forms stay unmarked.
const published = new Set(facts.filter((f) => f.status !== "facts").flatMap((f) => f.forms));
const firstTime = [...new Set(facts.filter((f) => f.status === "facts").flatMap((f) => f.forms))]
  .filter((form) => !published.has(form))
  .sort((a, b) => b.length - a.length);
const flag = (text) =>
  firstTime.reduce((t, form) => t.replace(new RegExp(form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), `${form}⚑`), text);

const out = [];
const w = (s = "") => out.push(flag(s));
const list = (items) => items.forEach((i) => w(`- ${i}`));
const projectName = (slug) => [...caseStudies, ...entries].find((p) => p.slug === slug)?.name ?? slug;
const exploded = (view) => {
  w(`**${ui.drawing}** (the drawing marks "${view.focus}": *${n(view.callout)}*)`);
  w();
  w("| Layer | Detail |");
  w("|---|---|");
  view.layers.forEach((l) => w(`| ${l.id === view.focus ? `**${n(l.name)}**` : n(l.name)} | ${n(l.detail)} |`));
  w();
  w(`*Text alternative:* ${n(view.caption)}`);
};

w("# hosseinhp.com copy deck (Phase 1: Hossein's day)");
w();
w("Generated from `src/content/` by `npm run deck`. Everything below is exactly what the site will say.");
w("Marks: **[new]** = not in the copy you approved on 8 Dec (new or changed), so it needs your OK. **⚑** = a number in your fact base that has never been published before.");
w();

w("## 1. The top of the page");
w();
w(`- **Name:** ${site.name}`);
w(`- **Headline (LinkedIn, word for word):** ${n(site.headline)}`);
w(`- **Intro line:** ${n(site.intro)}`);
w(`- **Location:** ${site.location} · ${site.workMode}`);
w(`- **Availability:** ${n(skimBar.availability)}`);
w(`- **Bar labels:** ${[skimBar.emailLabel, skimBar.copyLabel, skimBar.copiedLabel, skimBar.copyFailedLabel, skimBar.cvLabel, skimBar.mapLabel, skimBar.skipLink].map(n).join(" · ")}`);
w(`- **Home page title:** ${n(site.meta.title)}`);
w(`- **Home page description:** ${n(site.meta.description)}`);
w();

w(`## 2. ${world.name}: the world`);
w();
w("All new. It follows the plan in WORLD.md.");
w();
w(`- **Intro:** ${world.intro}`);
w(`- **Map:** ${Object.values(world.map).join(" · ")}`);
const claims = new Map(props.map((p) => [p.id, p]));
for (const place of world.places) {
  w();
  w(`### ${place.name} (${place.time})`);
  w();
  w(`**${place.heading}**`);
  w();
  place.paragraphs.forEach((p) => {
    w(p);
    w();
  });
  if (place.hint) w(`*How to play here:* ${place.hint}`);
  w();
  w(`*Text alternative for the scene:* ${place.scene}`);
  w();
  w("| Prop | Opens | What it claims | Source |");
  w("|---|---|---|---|");
  for (const prop of place.props) {
    const opens = !prop.opens ? "nothing" : "card" in prop.opens ? `the "${place.cards.find((c) => c.id === prop.opens.card)?.heading}" card` : projectName(prop.opens.project);
    const c = claims.get(prop.id);
    w(`| ${prop.name} | ${opens} | ${c?.claim ?? "**MISSING**"} | ${c?.source ?? "**MISSING**"} |`);
  }
  for (const card of place.cards) {
    w();
    w(`**Card: ${card.heading}**`);
    w();
    card.paragraphs.forEach((p) => {
      w(p);
      w();
    });
    if (card.courses) w(`*Lists the courses (section 7). Note above the list:* ${n(homeUi.coursesNote)}`);
    if (card.projects) w(`*Lists, side by side:* ${card.projects.map(projectName).join(", ")}`);
    if (card.exploded) exploded(card.exploded);
  }
}
w();

w(`## 3. ${world.rhythm.heading}: where I usually am right now`);
w();
w(`Opens with: "${world.rhythm.now}" (Padova time, ${world.rhythm.timeZone})`);
w();
const hhmm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
w("| Days | From | To | Place | Line |");
w("|---|---|---|---|---|");
for (const s of world.rhythm.slots) {
  w(`| ${s.days.map((d) => world.rhythm.days[d]).join(", ")} | ${hhmm(s.from)} | ${hhmm(s.to)} | ${s.place} | ${s.line} |`);
}
w(`| any other time | | | ${world.rhythm.otherwise.place} | ${world.rhythm.otherwise.line} |`);
w();
w("**Without JavaScript, the page shows the week as text:**");
w();
world.rhythm.week.forEach((p) => {
  w(p);
  w();
});

w("## 4. The gym's game");
w();
w(`- **How to play:** ${world.play.hint}`);
w(`- **Keyboard:** ${world.play.keyboard}`);
w(`- **Captions:** ${Object.values(world.play.outcomes).join(" · ")}`);
w(`- **Scoreboard:** ${Object.values(world.play.scoreboard).join(" · ")}`);
w(`- **Banner:** ${world.play.banner}`);
w(`- **${world.play.results} on the scoreboard:** ${results.map((r) => `${r.value} ${n(r.label)}`).join(" · ")}`);
w();
w(`**${world.play.hardProblems.heading}** (a dig opens the next one). ${world.play.hardProblems.intro}`);
w();
w("| Problem | What the code does | Project |");
w("|---|---|---|");
hardProblems.forEach((h) => w(`| ${n(h.problem)} | ${n(h.fix)} | ${projectName(h.project)} |`));
w();
w(`**${world.play.lessons.heading}** (an ace opens the next one). ${world.play.lessons.intro}`);
w();
lessons.forEach((l) => w(`- **${n(l.problem)}** (${projectName(l.project)}): ${n(l.lesson)}`));
w();

w("## 5. Case studies");
for (const c of caseStudies) {
  w();
  w(`### ${c.name}`);
  w();
  w(`*${n(c.kicker)}*  `);
  w(`${n(c.context)} · ${n(c.period)} · ${n(c.role)} · ${n(c.status)}`);
  w();
  w(`- **Page title:** ${n(c.meta.title)}`);
  w(`- **Description:** ${n(c.meta.description)}`);
  w();
  w(`**${ui.tldr}**  `);
  w(`${ui.problem}: ${n(c.tldr.problem)}  `);
  w(`${ui.role}: ${n(c.tldr.role)}  `);
  w(`${ui.outcome}: ${n(c.tldr.outcome)}`);
  for (const [title, prose] of [[ui.dig, c.dig], [ui.set, c.set], [ui.spike, c.spike], [ui.hindsight, c.hindsight]]) {
    w();
    w(`**${title}**${prose.proposed ? " **[PROPOSED]**" : ""}`);
    w();
    prose.paragraphs.forEach((p) => {
      w(n(p));
      w();
    });
    if (prose.points) list(prose.points.map(n));
  }
  w();
  w(`**Stack:** ${c.stack.join(" · ")}  `);
  w(`**Links:** ${c.links.length ? c.links.map((l) => `[${l.label}](${l.href})`).join(" · ") : "none"}  `);
  w(`**Result:** ${c.metric.value} · ${n(c.metric.label)}`);
  w();
  exploded(c.exploded);
}
w();

w("## 6. Shorter entries, with how each is built");
for (const e of entries) {
  w();
  w(`### ${e.name}`);
  w(`*${n(e.kicker)}* · ${n(e.context)} · ${n(e.period)} · ${n(e.role)}`);
  w();
  w(n(e.summary));
  w();
  list(e.highlights.map(n));
  w();
  w(`**Stack:** ${e.stack.join(" · ")}${e.links.length ? `  \n**Links:** ${e.links.map((l) => `[${l.label}](${l.href})`).join(" · ")}` : ""}${e.metric ? `  \n**Result:** ${e.metric.value} · ${n(e.metric.label)}` : ""}`);
  if (e.exploded) {
    w();
    exploded(e.exploded);
  }
}
w();

w(`## 7. ${homeUi.about}, ${homeUi.experience.toLowerCase()}, ${profile.journey.heading.toLowerCase()}, courses`);
w();
profile.about.paragraphs.forEach((p) => {
  w(n(p));
  w();
});
for (const r of profile.experience) {
  w(`### ${n(r.title)}, ${r.company}`);
  w(`${n(r.period)} · ${n(r.place)}`);
  w();
  w(n(r.summary));
  w();
  list(r.highlights.map(n));
  w();
}
w(`### ${n(profile.journey.heading)}`);
w();
w(n(profile.journey.intro));
w();
list(profile.journey.steps.map((s) => `**${n(s.when)} · ${n(s.where)}:** ${n(s.what)}${s.detail ? `. ${n(s.detail)}` : ""}`));
w();
w(`*Text alternative:* ${n(profile.journey.caption)}`);
w();
w("### Courses");
w();
list(profile.certifications.map((c) => `${c.name}, ${c.issuer}${c.issued ? `, ${c.issued}` : ""}${c.verify ? ` ([verify](${c.verify.href}))` : ""}`));
w();
w(`**Home page section labels:** ${Object.values(homeUi).map(n).join(" · ")}`);
w();
w(`**Case-study labels:** ${Object.values(ui).map(n).join(" · ")}`);
w();

w("## 8. /now and /cv");
w();
w(`- **/now title:** ${n(now.meta.title)}`);
w(`- **Updated:** ${now.updated}`);
w();
w(n(now.intro));
w();
list(now.focus.map((f) => `**${n(f.title)}**${f.status ? ` (${f.status})` : ""}: ${n(f.detail)}`));
w();
w(`**Open to:** ${n(now.openTo)}`);
w();
w(`- **/cv title:** ${n(cv.meta.title)}`);
w(`- **PDF button:** ${n(cv.pdf.label)} (the Software Engineer CV)`);
w();
w(n(cv.summary));
w();
cv.skills.forEach((g) => w(`- **${g.name}:** ${g.items.join(", ")}`));
w();
w(n(cv.alsoUsed));
w();

w("## 9. Colophon and 404");
w();
w(`**${colophon.lede}**`);
w();
for (const item of colophon.code.items) w(`- **${item.name}:** ${n(item.detail)}`);
for (const p of colophon.design.paragraphs) w(`- ${n(p)}`);
w();
w(`**404, ${n(notFound.heading)}:** ${n(notFound.intro)}`);
w();

w("## 10. Fact trace (numbers)");
w();
w("Every digit in the copy is covered by one of these entries (`npm run check:copy` enforces it). PF = line in PROJECTS_FACTS.md.");
w();
w("| Status | Forms in copy | Claim | Source |");
w("|---|---|---|---|");
// Written unmarked, so the forms column stays readable.
for (const f of facts) out.push(`| ${f.status === "facts" ? "⚑ first time" : f.status} | ${f.forms.join(", ")} | ${f.claim} | ${f.source} |`);
w();
w("## 11. Prop trace");
w();
w("Every prop drawn in the world, from `src/content/props.ts` (`npm run check:copy` fails on a prop without an entry).");
w();
w("| Prop | What it claims | Source |");
w("|---|---|---|");
for (const p of props) out.push(`| ${p.id} | ${p.claim} | ${p.source} |`);

mkdirSync(".private", { recursive: true });
writeFileSync(".private/COPY_DECK.md", out.join("\n") + "\n");
const fresh = out.join("\n").match(/\*\*\[new\]\*\*/g)?.length ?? 0;
console.log(`copy deck: .private/COPY_DECK.md (${out.length} lines, ${fresh} strings marked [new])`);
