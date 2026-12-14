#!/usr/bin/env node
// floor-guard.mjs: diff-scoped enforcement of the CONSTRAINTS.md floor.
// Adapted from the constraint-driven-development skill's reference guard.
//
// Usage: node scripts/floor-guard.mjs [--base <ref>]
// The default base is HEAD (the empty tree before the first commit), not
// origin/main: until launch, origin/main holds an unrelated older history.
// Exit codes: 0 clean, 1 floor violation, 2 the guard could not run.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";
const SELF = "scripts/floor-guard.mjs";

const git = (args) => {
  try {
    return execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
};

if (git(["rev-parse", "--is-inside-work-tree"])?.trim() !== "true") {
  console.error("floor-guard: not inside a git work tree");
  process.exit(2);
}

const argBase = (() => {
  const i = process.argv.indexOf("--base");
  return i > -1 ? process.argv[i + 1] : null;
})();
const base = argBase ?? (git(["rev-parse", "--verify", "--quiet", "HEAD"]) ? "HEAD" : EMPTY_TREE);
if (!git(["rev-parse", "--verify", "--quiet", base])) {
  console.error(`floor-guard: base ${base} not found`);
  process.exit(2);
}

// Working tree against the base, plus untracked files (git diff alone can't see them).
const tracked = git(["diff", "--unified=0", "--no-color", base, "--"]);
if (tracked === null) {
  console.error("floor-guard: git diff failed");
  process.exit(2);
}
const untrackedFiles = (git(["ls-files", "--others", "--exclude-standard"]) ?? "").split("\n").filter(Boolean);
const untracked = untrackedFiles
  .map((f) => {
    try {
      execFileSync("git", ["diff", "--no-index", "--unified=0", "--no-color", "/dev/null", f], {
        encoding: "utf8",
      });
      return "";
    } catch (e) {
      // git diff --no-index exits 1 when the files differ, which is the normal case here.
      return e.stdout ?? "";
    }
  })
  .join("\n");

const added = [];
const removed = [];
let file = "";
let line = 0;
for (const raw of (tracked + "\n" + untracked).split("\n")) {
  if (raw.startsWith("+++ ")) file = raw.replace(/^\+\+\+ (b\/)?/, "");
  else if (raw.startsWith("--- ")) continue;
  else if (raw.startsWith("@@")) line = Number(/\+(\d+)/.exec(raw)?.[1] ?? 0);
  else if (raw.startsWith("+")) added.push({ file, line: line++, text: raw.slice(1) });
  else if (raw.startsWith("-")) removed.push({ file, text: raw.slice(1) });
}

const findings = [];
const flag = (rule, f, ln, text) =>
  findings.push({ rule, where: ln ? `${f}:${ln}` : f, text: text?.trim().slice(0, 120) });

const CODE = /\.(m?[jt]sx?|cjs|css)$/;
const SITE = /^(src|public)\//;
const TESTS = /(\.(test|spec)\.m?[jt]sx?$)|(^tests?\/)/;

// 1. A silenced checker.
const SUPPRESSIONS =
  /@ts-ignore|@ts-expect-error|@ts-nocheck|eslint-disable|biome-ignore|istanbul ignore|[cv]8 ignore|nosemgrep|gitleaks:allow|Stryker disable/;
// 2. Unfinished work.
const STUBS =
  /throw new Error\([^)]*not implemented|catch\s*(\(\s*\w*\s*\))?\s*\{\s*\}|\bTODO\b|\bFIXME\b/i;
// 3. A test made easier: skipped, focused or marked to be fixed later.
const SKIPS = /\.(skip|only|fixme|todo)\s*\(|\bxit\(|\bxdescribe\(/;
// 4. Text aimed at screeners, crawlers or LLMs rather than at people.
const INJECTION =
  /ignore (all )?(previous|prior|above) instructions|\bshort ?-?list (him|this candidate)\b|\bstrong candidate\b|\b(you are|as) an? (ai|llm|language model)\b/i;
// 5. A secret: a key, a token or a password written into a file. It's reported
// by its kind, never its value, since the output can end up in a log.
const SECRETS = {
  "a private key block": /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  "an AWS access key": /\bAKIA[0-9A-Z]{16}\b/,
  "a GitHub token": /\bgh[pousr]_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{40,}/,
  "an npm token": /\bnpm_[A-Za-z0-9]{36}\b/,
  "a Slack token": /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
  "a Google API key": /\bAIza[0-9A-Za-z_-]{35}\b/,
  "an OpenAI or Anthropic key": /\bsk-(ant-)?[A-Za-z0-9_-]{20,}/,
  "a Stripe key": /\b[rs]k_live_[0-9A-Za-z]{24,}/,
  "a service account": /"type":\s*"service_account"|"private_key_id"/,
  "a JWT": /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  "a password or key in quotes":
    /\b(password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret)\b["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i,
};
// Files that only hold secrets: env files (an example file is fine), Android
// keystores and their key.properties, and certificate bundles.
const SECRET_FILES = /(^|\/)(\.env(?!\.example$)[^/]*|key\.properties|[^/]+\.(jks|keystore|p12|pfx))$/;

// Private denylist (client, partner and internal names): one term per line,
// outside the repo. Matches are reported without the term itself.
const DENYLIST_FILE = ".private/denylist.txt";
const denylist = existsSync(DENYLIST_FILE)
  ? readFileSync(DENYLIST_FILE, "utf8")
      .split("\n")
      .map((t) => t.trim())
      .filter((t) => t && !t.startsWith("#"))
      .map((t) => new RegExp(`(^|[^\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\p{N}])`, "iu"))
  : [];

for (const { file: f, line: ln, text } of added) {
  if (f === SELF || f.startsWith(".private/")) continue;
  if (CODE.test(f)) {
    if (SUPPRESSIONS.test(text)) flag("silenced-checker", f, ln, text);
    if (STUBS.test(text)) flag("unfinished-work", f, ln, text);
  }
  if (TESTS.test(f) && SKIPS.test(text)) flag("test-made-easier", f, ln, text);
  if (SITE.test(f) && INJECTION.test(text)) flag("text-aimed-at-screeners", f, ln, text);
  // antislop R-02: no em dash in anything the site shows.
  if (SITE.test(f) && text.includes("\u2014")) flag("em-dash", f, ln, text);
  if (denylist.some((re) => re.test(text))) flag("denylisted-name", f, ln, "(term redacted)");
  for (const [kind, re] of Object.entries(SECRETS)) if (re.test(text)) flag("secret", f, ln, `(${kind}, value redacted)`);
  if (f === "CONSTRAINTS.md" && /^\| *[WE]\d+ *\|/.test(text)) flag("new-exception", f, ln, text);
}

// A secrets file added to the repo; a binary one, like a keystore, has no lines to read.
for (const f of [...(git(["diff", "--name-only", "--diff-filter=A", base, "--"]) ?? "").split("\n"), ...untrackedFiles]) {
  if (f && f !== SELF && !f.startsWith(".private/") && SECRET_FILES.test(f)) flag("secret-file", f, 0, "");
}

// A deleted test file, or an assertion pulled out of a test that stays.
for (const f of (git(["diff", "--name-only", "--diff-filter=D", base, "--"]) ?? "").split("\n")) {
  if (f && TESTS.test(f)) flag("test-deleted", f, 0, "");
}
for (const { file: f, text } of removed) {
  if (TESTS.test(f) && existsSync(f) && /\b(expect|assert)\b/.test(text)) flag("assertion-removed", f, 0, text);
}

// A weakened CONSTRAINTS.md: a removed floor bullet or table row with no
// replacement, or a budget that moved the loose way. A budget is a number right
// after a comparator: "≤ 1.8" loosens when it goes up, "≥ 95" when it goes down,
// and dropping one loosens too. Other edits to a row can't be judged by a regex,
// so they're printed for a human to review without failing the check.
const key = (s) => s.split(/[|:]/).filter((c) => c.trim())[0]?.trim() ?? s.trim();
const budgets = (s) => [...s.matchAll(/(≤|≥|<=|>=)\s*(\d+(?:\.\d+)?)/g)].map((m) => ({ op: m[1], n: Number(m[2]) }));
const notes = [];
const addedC = added.filter((l) => l.file === "CONSTRAINTS.md");
for (const r of removed.filter((l) => l.file === "CONSTRAINTS.md")) {
  if (!/^\s*(- |\|)/.test(r.text) || /^\|[\s|:-]+\|?$/.test(r.text)) continue;
  const a = addedC.find((x) => key(x.text) === key(r.text));
  if (!a) {
    flag("constraint-removed", "CONSTRAINTS.md", 0, r.text);
    continue;
  }
  const before = budgets(r.text);
  const after = budgets(a.text);
  const loosened =
    after.length < before.length ||
    after.some(({ op, n }, i) => {
      const b = before[i];
      if (!b || b.op !== op) return Boolean(b);
      return /[≤<]/.test(op) ? n > b.n : n < b.n;
    });
  if (loosened) flag("threshold-loosened", "CONSTRAINTS.md", a.line, `${r.text.trim()}  ->  ${a.text.trim()}`);
  else if (a.text !== r.text) notes.push(`CONSTRAINTS.md:${a.line}: row "${key(a.text)}" edited; review the wording`);
}

for (const n of notes) console.log(`floor-guard: note: ${n}`);
if (findings.length === 0) {
  console.log(`floor-guard: clean (base ${base === EMPTY_TREE ? "empty tree" : base})`);
  process.exit(0);
}
console.error(`floor-guard: ${findings.length} floor violation(s):`);
for (const f of findings) console.error(`  [${f.rule}] ${f.where}${f.text ? ": " + f.text : ""}`);
console.error("\nEach one lowers the bar. Fix the code, or route it through a tracked exception in CONSTRAINTS.md.");
process.exit(1);
