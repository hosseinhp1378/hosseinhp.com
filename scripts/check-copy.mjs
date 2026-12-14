#!/usr/bin/env node
// check-copy.mjs: checks every string a visitor reads, in src/content/<lang>/.
//   1. Each digit is covered by an entry in src/content/facts.ts.
//   2. No em dash (antislop R-02).
//   3. No text aimed at screeners, crawlers or LLMs.
//   4. No name from the private denylist (.private/denylist.txt), when it exists.
//   5. Every character is in the subset web fonts (scripts/subset-fonts.py),
//      or on the short list of symbols that deliberately use a system font.
//   6. Every prop drawn in a world (src/content/<lang>/world.ts) has a claim
//      and a source in src/content/props.ts, and every entry there is drawn.
// Values of keys that hold URLs or ids aren't copy, so they're skipped.
// Exit codes: 0 clean, 1 findings, 2 the check could not run.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const CONTENT = "src/content";
const SKIP_KEYS = new Set(["href", "src", "slug", "project", "focus", "id"]);
const INJECTION =
  /ignore (all )?(previous|prior|above) instructions|\bshort ?-?list (him|this candidate)\b|\bstrong candidate\b|\b(you are|as) an? (ai|llm|language model)\b/i;

const files = [];
const collect = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collect(p);
    else if (e.name.endsWith(".ts")) files.push(p);
  }
};
for (const e of readdirSync(CONTENT, { withFileTypes: true })) {
  if (e.isDirectory()) collect(join(CONTENT, e.name));
}
if (files.length === 0) {
  console.error("check-copy: no content files found");
  process.exit(2);
}

let facts;
try {
  ({ facts } = await import(new URL(`../${CONTENT}/facts.ts`, import.meta.url)));
} catch (e) {
  console.error(`check-copy: could not load facts.ts: ${e.message}`);
  process.exit(2);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A form only counts on digit boundaries, so "16" can't cover "160".
const forms = facts.flatMap((f) =>
  f.forms.map(
    (form) =>
      new RegExp(`${/^\d/.test(form) ? "(?<![\\d.,])" : ""}${escape(form)}${/\d$/.test(form) ? "(?!\\d)" : ""}`, "g"),
  ),
);

const denylist = existsSync(".private/denylist.txt")
  ? readFileSync(".private/denylist.txt", "utf8")
      .split("\n")
      .map((t) => t.trim())
      .filter((t) => t && !t.startsWith("#"))
      .map((t) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(t)}($|[^\\p{L}\\p{N}])`, "iu"))
  : [];

// Keep in sync with UNICODES in scripts/subset-fonts.py.
const FONT_CHARS = new Set([
  ...Array.from({ length: 0x7f - 0x20 }, (_, i) => 0x20 + i),
  0xa0, 0xb7, 0xd7, 0x2013, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2212,
  0xc0, 0xc8, 0xc9, 0xcc, 0xd2, 0xd9, 0xe0, 0xe8, 0xe9, 0xec, 0xf2, 0xf9,
]);
// Symbols the fonts don't draw; they render in a system font, which is fine.
const SYSTEM_GLYPHS = new Set([..."→⌘"].map((c) => c.codePointAt(0)));

const findings = [];
let strings = 0;

const check = (file, line, text) => {
  strings++;
  const covered = new Array(text.length).fill(false);
  for (const re of forms) {
    for (const m of text.matchAll(re)) covered.fill(true, m.index, m.index + m[0].length);
  }
  for (const m of text.matchAll(/\d+/g)) {
    if (covered.slice(m.index, m.index + m[0].length).some((c) => !c)) {
      const from = Math.max(0, m.index - 30);
      findings.push(`${file}:${line}: [uncovered-number] "${m[0]}" in "…${text.slice(from, m.index + 30)}…"`);
    }
  }
  if (text.includes("\u2014")) findings.push(`${file}:${line}: [em-dash] "${text.slice(0, 80)}"`);
  if (INJECTION.test(text)) findings.push(`${file}:${line}: [text-aimed-at-screeners] "${text.slice(0, 80)}"`);
  if (denylist.some((re) => re.test(text))) findings.push(`${file}:${line}: [denylisted-name] (term redacted)`);
  for (const ch of new Set(text)) {
    const cp = ch.codePointAt(0);
    if (cp === 0x0a || FONT_CHARS.has(cp) || SYSTEM_GLYPHS.has(cp)) continue;
    findings.push(`${file}:${line}: [not-in-fonts] "${ch}" (U+${cp.toString(16).toUpperCase().padStart(4, "0")}): add it to scripts/subset-fonts.py and rebuild the fonts`);
  }
};

for (const file of files) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const lineOf = (node) => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isPropertyAssignment(node)) {
      const key = node.name.getText(source).replace(/^["']|["']$/g, "");
      if (SKIP_KEYS.has(key)) return;
      visit(node.initializer);
      return;
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      check(file, lineOf(node), node.text);
    } else if (ts.isTemplateExpression(node)) {
      check(file, lineOf(node), [node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join(" "));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

// Every prop is a claim (CONSTRAINTS.md floor), so each one needs a registry entry.
let props;
try {
  ({ props } = await import(new URL(`../${CONTENT}/props.ts`, import.meta.url)));
} catch (e) {
  console.error(`check-copy: could not load props.ts: ${e.message}`);
  process.exit(2);
}
const registered = new Map();
for (const p of props) {
  if (registered.has(p.id)) findings.push(`${CONTENT}/props.ts: [prop-duplicate] "${p.id}" is registered twice`);
  registered.set(p.id, p);
  if (!p.claim?.trim() || !p.source?.trim()) findings.push(`${CONTENT}/props.ts: [prop-unsourced] "${p.id}" needs a claim and a source`);
}
const drawn = new Set();
for (const e of readdirSync(CONTENT, { withFileTypes: true })) {
  const file = join(CONTENT, e.name, "world.ts");
  if (!e.isDirectory() || !existsSync(file)) continue;
  const { world } = await import(new URL(`../${file}`, import.meta.url));
  for (const place of world.places) {
    for (const prop of place.props) {
      drawn.add(prop.id);
      if (!registered.has(prop.id)) {
        findings.push(`${file}: [prop-unregistered] "${prop.id}" in ${place.id} has no claim in ${CONTENT}/props.ts`);
      }
    }
  }
}
for (const id of registered.keys()) {
  if (!drawn.has(id)) findings.push(`${CONTENT}/props.ts: [prop-not-drawn] "${id}" isn't in any place`);
}

if (findings.length === 0) {
  console.log(`check-copy: clean (${strings} strings in ${files.length} files, ${facts.length} facts, ${drawn.size} props)`);
  process.exit(0);
}
console.error(`check-copy: ${findings.length} finding(s):`);
for (const f of findings) console.error(`  ${f}`);
process.exit(1);
