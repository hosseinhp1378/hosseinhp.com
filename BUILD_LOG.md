# Build log

How hosseinhp.com was rebuilt with Claude Code, phase by phase: decisions, skills and agents used, check results, and what failed. Every entry is a true statement. This file is the source for the "How I built this" case study.

## 2026-12-08 · Phase 0: setup

**Stack chosen:** Next.js 16.5.1 (App Router, `output: 'export'`), React 19.3.1, TypeScript 5 in strict mode, ESLint 9. Built with Claude Code (Claude Opus 5.5).

**Done**

- Read the source material before proposing anything: the fact base every claim must trace to, the approved LinkedIn copy, the CV sources, and the old site's content and assets.
- Replaced the old Flutter Web site in the same repo with a fresh git history, after a verified `git bundle` backup.
- Scaffolded with `create-next-app@16.5.1` and kept only what the site needs, dropping the sample assets and fonts.
- Wrote `CONSTRAINTS.md` with the `constraint-driven-development` skill: the floor, plus every budget with its number, the reason for it, its checker and the phase it activates in. Wrote `scripts/floor-guard.mjs`, adapted from that skill's reference guard. It checks each task's diff for suppressed checks, stubs, weakened tests, text aimed at screeners, private names and loosened budgets.
- Tested the guard against six planted violations. It caught all six, and it didn't flag "animation" for containing a denylisted short name.

**Surprises**

- The scaffold's `AGENTS.md` asks agents to read the docs bundled in `node_modules/next/dist/docs/` before writing code. Reading them first paid off. `create-next-app` 16.5.1 enables Cache Components and Partial Prefetching by default, but the bundled static-export guide says neither is supported with `output: 'export'` yet. Both are off.
- `create-next-app` 16.5.1 installs ESLint 10, but the latest `eslint-plugin-react` (7.37.5), `eslint-plugin-jsx-a11y` (6.10.2) and `eslint-plugin-import` (2.32.0) declare support only up to ESLint 9. ESLint is pinned to 9 so the accessibility lint rules run on a version they support. Revisit when the plugins support 10.
- The floor guard compares against `HEAD` rather than `origin/main`: until launch, `origin/main` still points at the old, unrelated history.

**Checks:** `npm run check` (typecheck, lint, floor guard) and `npm run build` pass.

**Skills used:** constraint-driven-development.
**Agents used:** none yet.

**Gate:** Hossein approved Phase 0 and answered the open questions: the line-up, the LinkedIn headline, which CV to serve, the Crypto Alerts iOS status, AI crawlers, `sameAs` links and the commit identity.

## 2026-12-08 · Phase 1: content

**Installed:** the anti-slop rules (miqdadbadjuber/anti-slop) as a Claude Code plugin. They run in "during" mode while building.

**Done**

- Wrote the whole content layer as typed TypeScript in `src/content/en/`: the score bar and stat sheet, 14 shots with their saves, 3 conceded goals told as lessons, 4 case studies (Dig, Set, Spike, Post-match notes, each with exploded-view layers and a text alternative), 5 shorter entries, experience, the Tehran-to-Padova transfer, /now and /cv.
- Strings live in `src/content/<lang>/`, so a second language means a second folder.
- Every number in the copy has an entry in `src/content/facts.ts`, with its source line in the fact base and whether it was already public (CV or LinkedIn) or is published here for the first time.
- Wrote `scripts/check-copy.mjs`. It parses the content with the TypeScript compiler and fails on any digit no fact covers, any em dash, any text aimed at screeners and any denylisted name. A planted "Trusted by 500 teams, 99.9% uptime" with an em dash failed on all four counts.
- Wrote `scripts/copy-deck.mjs`, which renders the content into one review document, so the owner approves exactly what the site will say.
- Ran the anti-slop copywriting checklist and the seven-sweep copy edit. The scan caught two inanimate subjects with human verbs ("the yards decide", "every part type wants"), now rewritten.

**Surprises**

- The floor guard flagged its own constraints update: it read the `<` in `<lang>` as a budget comparator. It now treats only numbers right after `≤`, `≥`, `<=` or `>=` as budgets, and it fails when a budget loosens or disappears. Other row edits print a review note. A rerun of the loosening test still failed on all four planted cases.
- Node 24 loads the TypeScript content files directly (type stripping), so the scripts need no build step. That works because content files import only types.

**Fact audit:** a fresh-eyes agent, with no access to my reasoning, read the whole fact base and checked about 450 claims. About 415 were clean as written. It raised 2 high findings, both sourced to the owner's brief, which the agent hadn't been given. It also raised 15 medium findings (paraphrases that widened a claim, inferences stated as fact) and 12 low ones (a wrong line reference, loose registry forms). The medium and low findings are fixed, or are with the owner as decisions. The fixes include crediting colleagues where they wrote the code, narrowing two database claims, and dropping two unsourced phrases that had been copied from earlier approved text.

**Skills used:** antislop, antislop-copywriting, copy-editing.
**Agents used:** 1 fact-trace auditor (general-purpose, read-only).

**Gate:** Hossein approved the copy. He chose the positioning line ("I keep apps from conceding."), the availability line and the /now wording, and confirmed there are no em dashes, titles included. He kept the side project's engineering details and cut details about bugs in the employer's client apps. Three post-match notes were rewritten after those cuts.

**Anti-slop Delivery Gate (scoped report: copy only, no UI yet)**

- R-02 PASS: `check-copy` scans all 505 strings for the em dash and finds none. The brief's page-title pattern uses an em dash, so under R-37 it went to the owner as a decision instead of being followed or dropped silently.
- R-15 PASS: every action label says what it does: "Copy email address", "CV (PDF)", "Download the CV (PDF, 1 page)", "Full stat sheet", "Skip to box score".
- R-16 PASS: a scan for 50+ buzzwords and AI-vocabulary terms finds nothing.
- R-17 and R-36 PASS: every digit is covered by `facts.ts` (65 entries, each with a source line), and the fresh-eyes audit checked the claims. Numbers published for the first time are marked for the owner.
- R-18 N/A: no testimonials.
- R-23 PASS: no logo, avatar or photo has been made. Those wait for the identity phase and the owner's choice.
- R-38 PASS: nothing is invented. Reflections the owner hasn't confirmed are labeled [PROPOSED], and every choice is labeled as an option.
- Copywriting checklist PASS: the two human-verb tells are fixed. There are no teaser reveals, self-answered questions, mic-drop closers or exclamation marks. Lists use sentence case. The voice is first person, with the sports layer in labels and captions.
- Untouched blocks: the Purpose-Gate, Liveliness and UI craftsmanship items wait for UI work, from Phase 2 on.

## 2026-12-08 · Phase 2: identity

**Method:** the brief's creative method, run before any design. Prime set what success means (a 5-second skim on a phone, remembered a week later) and what must not happen (the owner's cliché list, no trademarks, no flags, budgets). Diverge produced 14 ideas tagged flexible, novel or wild, using five triggers: analogy, time shift, constraint flip, user fantasy and scale shift. Connect merged them into three directions, and Harvest kept all three, with the rest in a parking lot:

- **Programma:** the Italian matchday programme and vintage TV football graphics, as two spot inks on warm paper, with a felt-tip telestrator.
- **Oltremare:** Padova's limestone and terracotta by day; by night an ultramarine sky where the floodlights read as gold points. Ultramarine once travelled west from lapis mines in the east, as he did, and it says so without a flag.
- **Touchline:** pitch geometry as the layout system, exploded views drawn as technical line drawings, and one vivid keeper-kit accent.

**Agents used:** 3 designers in parallel (general-purpose), one per direction. Each got the full concept, the owner's cliché list, the anti-slop rules (in "during" mode), real copy only, and the same deliverables: an HTML board, phone and desktop screenshots it had to check itself, and notes with measured contrast ratios.

**Boards:** all three came back with every colour pair measured AA in both themes (26 to 34 pairs each), no horizontal overflow at 390 px, no em dashes, and a scripted click-through. I compared them myself rather than trusting the self-reports. A small DevTools Protocol script captured the same sections of each board at a true 390 px and at 1440 px, with reduced motion forced: the score bar, the replay, the keeper and the mark. My first attempt, plain `--screenshot` with an anchor, came back blank, because the boards render sections lazily.

- **Programma:** Saira and Newsreader, petrol ink and spot yellow on warm paper, a red felt-tip. The score bar is a ticket stub carrying the keeper's number 1. The keeper is line-engraved, and the mark is two posts joined by a felt-tip crossbar.
- **Oltremare:** one flared variable font (Commissioner, 47.6 KB), limestone and ultramarine, and gold only on the play at night. The calmest of the three, with the weakest keeper (a drawing mannequin).
- **Touchline:** one font (Archivo at three widths), turf ink with a magenta keeper kit. The replay is a true technical drawing with numbered callout balloons.

**Gate:** Hossein picked Programma, with Touchline's technical drawing for the exploded replay and the case-study diagrams. He also decided the keeper never carries a likeness: a purely graphic figure. That decision is final, not a placeholder. DESIGN.md records the direction, both colour sets with their measured contrast ratios, the type scale, the motion tokens and the signature motion ("Il tratto", the felt-tip drawing itself), the mark, the keeper rig, the replay drawing rules, every component, the sound recipes, and the risks with their guards.

## 2026-12-08 · Phase 3: spike the signature moment

**Built:** the whole signature moment on Photo Shark, as a vertical slice of the real app: shot, dive, save, replay, then the handoff to the case study.
- **The pitch** is server-rendered, so it works without JS. A small client island loads the play layer (and GSAP with it) only when the pitch nears the viewport and the main thread is idle, or on the first touch.
- **The keeper** reuses the approved board's rig: faceless, with every joint a rotate group. Each dive pose is measured at runtime, so the ball flies to wherever the glove actually ends up.
- **The replay** is a data-driven technical drawing: numbered plates on an axis, then the felt-tip ring, then the callout.
- **The case-study page** is statically generated per project.
- **The handoff** uses React 19.3's `<ViewTransition>`: the project title morphs, and the page pushes in like an app screen.

**Measured** on the static export, served the way production will serve it, in Chrome 158:
- **Lighthouse mobile** (slow 4G, 4× CPU), medians of 3 runs:
  - Home: LCP 1.05 s, TBT 6 ms, CLS 0.
  - Case study: LCP 1.05 s, TBT 10 ms, CLS 0.
  - Performance, Accessibility, Best Practices and SEO all score 100 on both pages.
- **LCP element:** HTML text on both pages, the positioning line and the TL;DR.
- **INP (lab):** 40 to 64 ms for the worst interaction across two runs, with real key and touch input at a 4× CPU slowdown.
- **Initial JS:** 137.8 KB gzip on the home page, against the 100 KB budget. An empty page already ships 134.1 KB, so this is the framework's floor (React 19.3 and the Next.js 16.5 App Router). A webpack build measured the same, so the bundler isn't the cause. The play layer is a separate 31.6 KB chunk that loads after first paint.

**What failed, and the fixes:**
- **Blank screenshots.** Plain `--screenshot` with anchors came back blank, so I built a small DevTools Protocol runner with real key and touch input.
- **Taps that didn't register.** Synthetic mouse clicks were ignored under mobile emulation. The runner now sends touch events, which is also the more honest test.
- **Overflow at 360 px.** Single-column grids let a track grow to its content's width, giving 12 px of horizontal overflow. They now use `minmax(0, 1fr)`, and one long label got shorter.
- **Silent catches.** The floor guard caught two empty `catch` blocks in the theme script; they now set an explicit fallback.
- **State in an effect.** React's lint rule flagged a `setState` call in an effect. Reduced motion is now read with `useSyncExternalStore`.
- **Lighthouse findings.** It reported a favicon 404 and a skip link pointing at an id that doesn't exist. The mark is now `icon.svg`, and each page renders its own skip link.
- **Layout shift.** Swapping in the play layer shifted layout, with CLS at 0.024. The static pitch now renders the same skeleton, and CLS is 0.
- **Polyfills in the JS budget.** The budget script counted `noModule` polyfills, which modern browsers never download. They're excluded now.

**Gate:** Hossein said go. He also approved exception W1 in CONSTRAINTS.md: while React and Next.js alone exceed 100 KB of initial JS, the limit is the framework floor plus at most 15 KB of our own code, re-checked when Next.js 17 ships. `check:js` now measures the floor on the framework-only page and enforces the limit. As designed, the floor guard reported the new exception loudly.

## 2026-12-08 · Phase 4: build (in progress)

**Home page:**
- **The score bar:** the approved ticket, ported from the Programma board. It holds the h1, the stats, Email, CV, and a Copy button that stays invisible until hydration, so readers without JS never meet a dead control. A native `<details>` holds the full stat sheet, and a compact pinned row appears once the ticket scrolls away.
- **The pitch:** now plays shots from every project, interleaved, with one goal conceded after every four saves, told as a lesson that links to that case study's post-match notes. Saves on case-study projects offer the replay. The others link to their team-sheet row. The play layer receives only what it needs (slugs, names, replay layers), so the page payload doesn't repeat every case study.
- **The other sections:** the box score, the transfer, about, a team sheet with shirt numbers (the keeper is 1, so the team starts at 2), courses, contact and a footer.
- **The desktop composition:** sections pair up differently down the page (RHYTHM 3).

**Drawings:**
- Long callouts wrap onto two lines.
- Flutter Cortex gets a tactics board instead of plates, as the brief asked.
- Crypto Alerts' layers are reordered, so the network gap separates what runs on the phone from what doesn't.

**Old URLs:** a tiny inline script maps the Flutter site's hash URLs to the new pages and sections.

**Checks:** Lighthouse mobile scores 100 in all four categories on 3 of 3 runs. CLS is 0, TBT 8 ms, and LCP 1.50 s (budget 1.8 s; it was 1.05 s on the much shorter spike page). Initial JS is the framework floor plus 1.4 KB of our code. There's no horizontal overflow at 360 px, and no console errors.

**Surprise:** two agent worktrees under `.claude/worktrees/` made ESLint scan their builds, which came to 12,148 problems, none in this code. The folder is now excluded from lint, TypeScript and git.

**Agents used:** 2 in parallel, each in its own git worktree. One builds `/cv`, `/now`, `/colophon` and the tactical-map 404. The other does sitemap, robots, JSON-LD, metadata, OG images and the `llms.txt` / `.md` twins.

## 2026-12-08 · Phase 4: controls, callouts palette, sound, Lite mode

**What shipped:**
- **The footer controls:**
  - Match (Padova time, day, night), sound and Lite mode, as real buttons with pressed states. They stay invisible until hydration, since none of them work without JS.
  - A "Callouts" button opens the palette on touch devices.
- **The callouts palette (Ctrl K or ⌘K):**
  - A native modal `<dialog>`, so the focus trap and Escape come built in, holding a combobox driven by `aria-activedescendant`.
  - It jumps to pages and home sections (focus moves with the jump), copies the email, and switches the match, sound or Lite mode.
  - Its code loads only on first use.
- **Sound:**
  - Synthesized with Web Audio and off by default: a net swish on a goal, a glove thud on a save, a scanner beep on the next shot, and a crowd murmur only while the pitch is on screen and the tab is in front.
  - The AudioContext is created synchronously inside the click (the iOS unlock). A returning visitor who left sound on gets audio from their first shot, because every shot is a gesture.
  - The synth loads on first use.
- **Lite mode:**
  - The same content with no play layer and no motion. The head script marks it before first paint.
  - Turning it on swaps the static pitch back in at once, and a reload never fetches the play chunk (checked in Chrome).
- **Match switch:** day/night is one function shared by the head script and the control, so they can't drift apart.

**Checks:**
- 26 scripted Chrome checks pass: the match override and its persistence, the palette's keyboard flow, sound toggles, Lite before paint, and no play chunk under Lite. There are no exceptions or console errors.
- Lighthouse mobile: home 100 in all four categories on 3 of 3 runs (LCP 1.06 s, TBT 6 ms, CLS 0), and a case study 100 in all four.

**Fixed in our own tooling:**
- **JS budget check:** it took the "framework floor" from the 404 page. That page shares the root layout, so the new footer controls counted as framework. It now reads Next's client-reference manifests and counts every initial chunk that holds one of our components as ours, whole. Before the fix it read floor 138.5 KB and ours 1.4 KB. Now it reads floor 130.6 KB and ours 9.3 KB, against a 15 KB allowance. The limit fell from 153.5 to 145.6 KB, so the check got stricter.
- **Local server:** it now gzips text the way Cloudflare will. Until now Lighthouse measured uncompressed transfers (the home HTML went out at 105 KB instead of 23 KB), so the earlier LCP figures in this log are pessimistic. The 1.50 s at the home-page milestone, measured that way, comes out at 1.06 s with gzip.

**What failed:**
- **Formatter download:** I ran `npx prettier`, but prettier isn't in this project, so npx downloaded it and reformatted the whole play layer with default settings. I restored the file from git and re-applied the edits by hand. This repo has no formatter; code follows the surrounding style.
- **Empty catch:** the floor guard caught an empty `catch {}` I put in the head script. It now has an explicit fallback (blocked storage reads as Lite off).
- **Night-match pressed states:** they were nearly invisible, because the night slab sits too close to the night paper. That included the pitch's aim buttons since the spike. Screenshots caught it, and pressed states now use inverted ink in both matches.

**Decision:**
- Under reduced motion the play layer still loads after LCP and plays static saves.
- Waiting for a first interaction instead would leave keyboard users nothing to focus.
- DESIGN.md §11 now says this in so many words.

**Next on performance:** the fonts are now the heaviest transfers (Saira 97 KB preloaded, Newsreader 129 KB). Subsetting them is queued for Phase 5.

## 2026-12-08 · Search and AI discoverability

**Built**

- `sitemap.xml` with the home page, /cv, /now, /colophon and the four case studies. It has no `lastmod`, because the content has no modification dates and a build timestamp isn't one.
- `robots.txt` allows everything and names the AI crawlers: the search crawlers (OAI-SearchBot, Claude-SearchBot, PerplexityBot) and the training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot), which Hossein chose to allow.
- **JSON-LD**, built only from the content layer:
  - The home page has a ProfilePage about a Person, with the role, education, employer, approved `sameAs` links and the CV skills the LinkedIn headline names.
  - Each case study has an Article. Photo Shark and Crypto Alerts & Alarms, the two with a Google Play link, describe their app as an Android SoftwareApplication.
  - The case-study JSON-LD sits in a new `work/[slug]/layout.tsx`, so the page file stays as it was.
- **Open Graph and Twitter cards** on every route. The root layout's canonical and `og:url` are `"./"`, which Next.js resolves against each route's own path, so a page that sets neither still points at itself.
- **Share cards** (1200 x 630, Programma inks, the posts mark, Saira) rendered at build time into `out/og/`.
- **Text for AI systems:** `scripts/write-twins.mjs` runs after the build. It writes `llms.txt` and Markdown twins of the case studies, /cv and /now from the content, word for word.
- `scripts/check-jsonld.mjs` checks the CONSTRAINTS.md floor rule that the JSON-LD states only what the page shows.

**What failed, and the fixes**

- The static export refused `sitemap.ts`, `robots.ts` and `opengraph-image.tsx` until each was marked `dynamic = "force-static"`.
- **Extensionless share cards.** `opengraph-image.tsx` rendered at build time, but the export wrote the files without an extension (`out/opengraph-image`), which a static host serves as `application/octet-stream`. Giving `generateImageMetadata` an id ending in `.png` failed under `[slug]`: the export build reported incomplete params. The cards now come from a static Route Handler whose param ends in `.png`, so each file keeps its type.
- **Fonts.** Satori reads neither WOFF2 nor variable-font axes. Saira was instanced with fontTools at the site's display (weight 800, width 70) and label (weight 600, width 90) settings, then subset to Latin: 48 KB each, with the OFL alongside.
- **An em dash in the twins script.** The script's em-dash check was written as an escape sequence, and it landed in the file as the character itself. A sweep caught it, and the check now builds the character from its code point.

**Checks**

- `npm run check` is clean, with the private denylist.
- `npm run build` runs the postbuild.
- `check:js`: the worst page carries 138.2 KB gzip, against a limit of 149.5 KB.
- Lighthouse 13.7.0 SEO scores 100 on `/` and on `/work/photo-shark`.
- `check:jsonld` passes on all four case studies. On the home page, 15 of 26 values aren't shown yet: the email, both universities, the employer, five skills and the six `sameAs` links. The home page is still the Phase 3 spike, so the check stays out of `check:task` until the new home page lands.

**Skills used:** schema, ai-seo, seo-audit.
**Agents used:** none.

## 2026-12-08 · Merging the search and AI discoverability work

**What happened:**
- **Worktree hazard:** the two agent worktrees were created from `origin`'s default branch, which still holds the old Flutter history. The SEO agent noticed and re-pointed its branch to `main` before working.
- **Ancestry checked before merging:** the branch had the same root commit as `main`, and neither the old Flutter commit nor the `flutter-legacy` tip was among its ancestors. It went onto `main` as a cherry-pick, so history stays linear.
- **Tool use checked:** I read the agent's transcript for network and install commands. It installed fontTools into a venv in the session scratchpad (nothing global) and downloaded Saira from Google Fonts (OFL). It ran no other package.

**Fixed on top of it:**
- **JSON-LD values off the page:** with the new home page, 4 of 66 JSON-LD values were missing from the page.
  - The Photo Shark and Crypto Alerts Play links now show in the box score, next to each case study: proof the apps are live.
  - `knowsAbout` keeps only the headline skills the home page names. "Context engineering" and "MCP" dropped out rather than being claimed without being shown.
- **`check:task`:** it now runs `check:js` and `check:jsonld` after the build. CONSTRAINTS.md already listed the JS budget as a task-end check, but the script never ran it. CONSTRAINTS.md also gains a JSON-LD row, so the floor rule "the JSON-LD states only what the page shows" is checked mechanically. Both changes tighten the bar.

**Checks:** `check:task` passes, with `check:jsonld` clean at 64 values in 5 blocks, all on their pages. Initial JS is 140.3 KB against a 146.1 KB limit (our code 9.3 KB). The share cards are served as `image/png`.

## 2026-12-08 · Case-study screenshots

**Sources:**
- Photo Shark and Parts Creator: the old site's assets, read with `git show flutter-legacy:<path>`, without checking the branch out.
- Crypto Alerts: its own repo, copied out read-only.
- Everything went to a gitignored staging folder first and was vetted there, image by image.

**What was rejected, and why:**
- **Four Parts Creator screens:** they show names on the private denylist (third-party data providers), a carmaker's press photo, or a VIN and plate pair that looks like a real vehicle and not test data.
- **One more Parts Creator list:** it repeats plate-style strings.
- **Two Crypto Alerts screens:** they carry iPhone-specific copy, and the iOS app isn't live.

**What shipped:**
- **Photo Shark:** 3 promotional phone shots, in Italian like the app; the alt text translates their captions.
- **Crypto Alerts:** 3 app screens (the ruler composer, the full-screen alarm, the alerts list), cropped below the status bar and above the home indicator.
- **Parts Creator:** 2 survey screens, which show its backend-driven forms. The first is cropped to the part that matters.
- Each image is AVIF with a WebP fallback, has real width and height, and loads lazily. All 8 together weigh 340 KB on disk across both formats. The conversion used the `sharp` copy already in `node_modules`, so nothing new was installed.

**Checks:**
- No horizontal overflow at 360 or 1440 px.
- All 8 images load as `image/avif`.
- Lighthouse mobile scores 100 in all four categories on Crypto Alerts and Photo Shark (LCP 0.9 s, CLS 0).
- `check:task` passes.

**Limit:** the only Photo Shark source is 393 px wide, so its shots show at most 13rem wide to stay sharp on 2x screens.

## 2026-12-09 · Merging the pages, and the browser suite

**Pages merge:**
- The pages agent's branch got the same check as the SEO branch: same root as `main`, no old Flutter commit among its ancestors, one commit on top of the spike. It went on as a cherry-pick (`f4efa51`): `/cv`, `/now`, `/colophon`, the tactical-map 404 and the CV PDF.
- I checked the colophon's claims at their sources, including the anti-slop license (MIT, from its LICENSE file).
- The agent reported that the PDF's text layer matches the printed page. That check runs again before publishing.

**Integration fixes:**
- The 404 page inherited the root canonical and `og:url`, which resolved to `/_not-found`, an address that doesn't exist. It now clears both.
- `/cv` and `/now` now point to their Markdown twins.
- The CV's shorter entries link to their rows on the home page's team sheet, no longer just to `/`.

**The browser suite** (`npm run test:e2e`, Playwright 1.65 in the installed Chrome, 53 tests in about 24 s). It covers the Playwright rows in CONSTRAINTS.md:
- Every route renders with JavaScript off. The home page and each case study show all their copy, read from the content layer.
- Unknown paths return 404.
- No horizontal scroll at 360, 768 or 1440 px, with full-page screenshots saved for review.
- Zero serious or critical axe violations in the day match, the night match and Lite mode, plus the save card, the replay and the palette.
- A Tab walk where every stop shows a focus ring, and the pitch played by keyboard alone: aim, shoot, replay, back.
- Static saves under reduced motion (the keeper's joints don't move).
- Names or captions on every animated moment.
- INP at 4x CPU.

`check:task` now runs the suite and takes 31 s end to end. Locally the 404 row runs against `scripts/serve-out.mjs`; `wrangler dev` comes with the deploy setup.

**What failed:**
- **INP:** the first INP run read 464 ms. It was measured while three other workers ran axe, so at 4x throttling it measured the machine. Alone it reads 56 to 72 ms. It now runs as its own Playwright project, after the rest.
- **Keyboard walk:** my first version expected more than 40 tab stops. The home page has 37, and it also keyed elements by their opening HTML, which two buttons can share. It now tracks element identity and checks that the walk reaches the skip link, the pitch and the footer.
- **Skipped test:** I wrote a `test.skip` for Lite mode, and the floor guard caught it. That test is now simply not defined for Lite, which has no play layer.

**Open for Hossein:** the CV PDF has three em dashes, from the CV project's source.

## 2026-12-09 · Phase 5: the meta case study

**Written:** "How I built this site", the fifth case study, drawn from this log.
- Every number has a fact entry with a new `log` status: measured while building this site and recorded here.
- Its post-match notes are marked proposed until Hossein confirms the wording.
- It joins the box score, the palette, the sitemap, `llms.txt`, the Markdown twins and the share cards, all automatically. The JSON-LD check stays clean at 73 values in 6 blocks.

**Checked before claiming:** Lighthouse mobile ran on all 9 sitemap pages, and every one scores 100 in all four categories (LCP 0.90 to 1.06 s).

**What failed:**
- **"No layout shift":** my first draft said this, but /cv (0.012) and Flutter Cortex (0.029) shift when the web fonts swap in. The sentence now says layout shift stays inside its 0.05 budget.
- **A test count:** the draft quoted the suite's test count, which went from 53 to 58 as soon as the page was added. The copy now says what the suite checks. Own JS reads "under 10 KB", not 9.3 KB, so small code changes can't make it false.
- **The tactics boards:** since Phase 4 they drew arrowheads onto the step labels, ran the felt-tip arrow through the last step's label, and started the goal box under that label. Passes now land on top of each disc, the felt-tip runs down the outside of its column, the loop rings the focus step's disc and label together, and the goal area sits below the labels. Flutter Cortex's board shows the same fix.

**Checks:** `check:task` passes in 32 s: 58 browser tests, INP 56 ms alone, initial JS 140.3 KB against a 146.1 KB limit.

## 2026-12-09 · Phase 5: the parallel audits, and what they caught

**The audits:** four read-only agents audited the build of `43b3b2f` in parallel, each with its own local server. Their reports stay private in `.private/audits/`.

| Audit | High | Medium | Low | Notes |
|---|---|---|---|---|
| Anti-slop, after mode, plus mobile layout | 12 | 0 | 4 | Delivery Gate: FAIL |
| Accessibility beyond axe | 2 | 10 | 10 | |
| Performance and SEO | 1 | 7 | 13 | |
| Fact trace, every number against the fact base | 3 | 4 | 13 | No claim about Hossein's career was false. The highs were site copy. |

**What they caught that this suite and my checks had missed:**
- **Box-score overprint:** on desktop the sticky box score had no background and stayed pinned down the whole page, printing over About, the team sheet and Contact. Clicks on Contact landed on its links. The suite's full-page screenshots are taken at scroll 0, where nothing overlaps. It now sticks only within its row, and a scrolling regression test guards it.
- **CLS:**
  - **The miss:** Lighthouse reported CLS 0, but a throttled first visit at 360 px measured 0.070 on the home page and 0.056 on the meta case study, both over the 0.05 budget. Lighthouse simulates throttling, so in its trace the fonts arrive before first paint.
  - **The fix:** both fonts are now subset with fontTools (`scripts/subset-fonts.py`), from 230 KB to 68 KB (Saira 45.5 KB, Newsreader 22.4 KB). They load through `next/font/local`, preloaded, with `font-display: optional`. All 18 throttled runs, every sitemap page at 360 and 412 px, now stay within 0.05.
  - **New guards:** `npm run test:cls` keeps it that way, and the CLS row in CONSTRAINTS.md names it. The copy check now fails on any character the subset fonts lack.
- **An invented motive:** I had written a sentence for the meta case study ("I also wanted the build to test agentic development...") that appears in none of Hossein's sources. It's deleted. Other overstatements were narrowed too: the courses note, two list intros, the About line about web apps, and what the fact registry and the keyboard test cover.
- **Old service worker:** the old Flutter site serves `flutter_service_worker.js` (HTTP 200, checked on the live site). A self-retiring worker now sits at that path, so returning visitors' browsers drop the old one after the cutover.

**Fixed as well:**
- **Keyboard and screen readers:**
  - The aim buttons' clipped focus ring.
  - Focus lost on "Take the shot", on Escape in the palette, after client-side navigation, and when Lite mode turns on mid-play.
  - Arrow-key aiming is now announced, and the palette's no-results state is a status message.
  - Drawings no longer read their caption three times, and selected states survive forced colors.
  - The compact bar covered focused controls; one `scroll-padding-top` rule fixed it.
- **Visual states:** disclosures and row links now look clickable, the store links no longer overlap the case-study rows, and hover, pressed and disabled states are visible.
- **The palette:** a visible label, the selection kept in view, visible copy results, and an error state if it fails to load.
- **The 404 plan:** it had left out "How I built this site" while claiming to show every page. The fifth room is drawn, and the build now fails if a page has no room.
- **Copy repetition:** five callouts shared one formula, Spike sections repeated the TL;DR, and the team sheet printed some metrics twice.
- **Deploy prep:** `public/_headers` (immutable caching for hashed files, security headers tested by the auditor), `wrangler.jsonc` with no custom domain yet, a favicon and an apple-touch icon.
- **SEO details:** a WebSite JSON-LD node, `MobileApplication` as the store-listing type, `og:locale` set to `en_US`, readable section headings in extracted text, and the old hash URLs redirected on `hashchange` too.

**What failed in my own fixes:**
- **Toggle names:** I gave the footer toggles fixed names ("Sound") while their visible text says "Sound: Off". Lighthouse flagged it as a WCAG 2.5.3 (Label in Name) failure on every page, and it's reverted.
- **My new pinned-bar test** first counted the bar's own links as covered by the bar.
- **The 404 page** gets no font preloads from Next.js. With `optional` fonts, a cold first visit straight to a 404 shows the fallback font. Accepted: with the new caching, anyone who has seen another page has both fonts cached.

**Checks:**
- `check:task` passes in about 30 s: 60 browser tests, INP 56 ms measured alone, JSON-LD clean at 75 values in 7 blocks, and initial JS 140.7 KB, of which ours is 9.6 KB.
- `test:cls`: 18 of 18 pass.
- Lighthouse mobile: 100 in all four categories on all 9 sitemap pages, with LCP 0.90 to 1.07 s, CLS 0 and no failing audits.

**Waiting on Hossein:**
- HSTS.
- The CV PDF: 3 em dashes, and it's untagged.
- The meta case study's post-match notes.
- Dates on the case studies.
- A redirect for the old CV path.
- Plain-language subtitles for Dig, Set and Spike.

## 2026-12-09 · Phase 5 gate: the owner's answers

**Hossein's answers:**
- **Preview:** review locally first, so there's no deploy yet.
- **CV PDF:** fix both the em dashes and the tagging.
- **Meta case study:** publish its post-match notes as written. They're confirmed and now on the page.

**The CV PDF:**
- **Sources checked first:** the served file was the no-photo Software Engineer build from 8 Dec, 20:05, and no source in the CV project had changed since. So a rebuild couldn't pick up another session's job-specific edits.
- **Em dashes:** all three came from LaTeX `---` ligatures. They're now a period, a period and a comma.
- **Metadata:** the PDF gains a title and its language.
- **Tagging, tried and not shipped:** it was tried first in a scratch copy. `\DocumentMetadata{tagging=on}` produced a tagged PDF, but it changed the approved layout: the summary lost its italics, the lists gained spacing, and the page ran longer.
- **What shipped:** the version without tagging. Its text layer differs from the old one only in those three spots, and its pixels change only on those three lines.
- **Scope:** only `cv_software_engineer.tex` changed in the CV project, and only that variant was rebuilt. The project's other uncommitted work was left alone.

## 2026-12-09 · Owner review: the direction changes

**Hossein's review of the local build:**
- The site is different from what he expected. He wants a storyboard-like site where visitors explore the sides of his life: his persona, what he's doing now, his work, and the rest.
- Goalkeeping should be one part of the site. The brief named it the core concept (§3.4); he now wants it as one scene among several.
- Choosing an aim with a button doesn't feel like taking the shot, and the ball's trajectory is bad.
- Volleyball is his favourite thing right now.
- He has a longer list of things to improve.

**My miss:** the brief asked for flicks and swipes. The build shipped three fixed aims (buttons, or a left, centre or right swipe on touch) and a ball that followed a pre-drawn GSAP path to one of them.

**What I built (local, not tracked):** a scenario board at `.private/concepts/storyboard-scenarios.html`.
- **Three scenarios, drawn as sketch-style SVG storyboard panels:**
  - A, a storyboard the visitor scrolls;
  - B, six court zones where the visitor serves to open each chapter (my recommendation);
  - C, a day in Padova that opens at the current hour.
- **A feel test on the same page:** a ball with gravity, air drag and Magnus spin, drawn through a perspective camera with a floor shadow. It has three scenes:
  - a serve, by pull-back or by flick;
  - a spike, timed by the release of a swipe, against a two-player block;
  - a penalty: a flick with curl against a keeper who reacts to the ball.
- **The serve's solver:** the gesture's strength sets a target depth. A solver then picks the speed and launch angle that land there and clear the net, so short serves come out as slow lobs and deep ones as fast topspin serves.

**Checks:** scripted Chrome runs, using Playwright from the repo's devDependencies, at 1280 and 390 px.
- Serves land in the zone aimed at or go out long.
- A spike down the line kills; a cross-court spike gets blocked.
- Early and late swipes report as mistimed.
- A central penalty is saved.
- A keyboard serve works.
- No page errors, and no horizontal overflow at 390 px.

**Failed along the way:**
- **The first serve camera sat too low.** It squashed the far court, where the zones are, into a strip under the net. It now looks down from a high broadcast angle.
- **The spike scene's floor didn't render.** Polygons with a corner behind the camera were skipped. Fixed with near-plane clipping.
- **Short serves clipped the net.** A fixed launch angle for each strength can't reach the short zones. The serve now solves speed and angle together.
- **At first every spike was blocked.** The block reached too high and too wide.

**Waiting on Hossein:**
- A scenario, or a mix.
- The control: pull-back or flick.
- Volleyball facts he's happy to publish.
- Whether he still plays in goal.
- His list of improvements.

## 2026-12-09 · The brief, rewritten around a world

**Hossein's answer to the scenario board:** wrong reading.
- By "storyboard" he meant **a world, or a scroll through the places of his life**:
  - an indoor volleyball court in a school;
  - the workplace where he sits and codes;
  - his free time at home.
- He asked for the rebuild prompt to change to include this. He'll start the build from scratch with it.

**What changed:**
- `WEBSITE_REBUILD_PROMPT.md` is now v2. The old one is saved at `.private/WEBSITE_REBUILD_PROMPT.v1.md`.
- **The concept** is a world the visitor scrolls through, place by place, with one hands-on interaction in each place. The three places he named are decided; the arrival from Tehran, a pitch for goalkeeping, the university and a contact "way out" are proposals for him to confirm.
- **The interaction rules** come from the first build's failures: direct gestures, simulated ball physics, misses that come from skill, keyboard play with the same skill, and no dead ends.
- **The process:** Hossein plays the art direction in Phase 2 and one playable place, the gym, in Phase 3, before the rest gets built.
- **Every prop in the world counts as a claim,** so it must trace to a confirmed fact.
- **Kept from v1:** the hard rules, sources, case-study structure, site map, SEO, hosting, the launch steps and every owner decision recorded in `.private/NOTES.md`. The v1 title pattern used an em dash; it's fixed to match his no-em-dash rule.
- **New sections:**
  - what to reuse from the first build;
  - what failed;
  - the technical gotchas;
  - a list of open questions for Phase 1 (his volleyball details, what's on his desk, what he does at home).

## 2026-12-10 · The world, Phase 0: a fresh start

**Hossein's answers:**
- Start from scratch: the first build's `main` became the local branch `build-1`, marked never-push in the git config, and a new `main` began with no history.
- This log continues from the first build.
- Local commits at milestones without asking each time. Every push still needs his OK.

**Done:**
- Read the brief, the whole fact base, the approved LinkedIn copy, the private notes, this log, the first build's constraints, code and audits, and the physics feel test before changing anything.
- Committed the two pending 9 Dec entries of this log as the last commit of the first build.
- Set up Next.js 16.5.1 from the first build's setup files, which already carry the static-export fixes and the ESLint 9 pin. create-next-app wasn't run again: it isn't in package.json, so npx would download and run it. 16.5.1 was still the latest stable release on 10 Dec. The security release due on 15 Dec gets applied before launch. GSAP stays out until the world needs it.
- Ported, re-reading each piece:
  - the quality bar: CONSTRAINTS.md, the floor guard and the check scripts;
  - the fact registry, the copy check, and the approved copy that doesn't depend on the concept;
  - search and AI discoverability: metadata, JSON-LD, the sitemap, robots.txt, llms.txt and the Markdown twins, the hash redirect, the self-retiring Flutter service worker, `_headers` and `wrangler.jsonc`;
  - the screenshots, the fixed CV PDF and the font-subset script;
  - the Playwright patterns.
- Every page is plain semantic HTML for now: the document the world will sit on.

**Changed while porting:**
- **Held back until Hossein answers in Phase 1:**
  - The About line "I play in goal": the brief now asks whether he still does.
  - The positioning line "I keep apps from conceding.": the brief lists it as open.
  - The football framing of some headings ("Transfer", "Team sheet") is marked for the Phase 1 copy pass.
- **Held back until Phase 5:** the meta case study, and the first build's measurements in the fact registry (its Lighthouse scores, INP and CLS readings, its fonts and its GSAP version). Phase 5 rewrites the case study from this log, with this build's numbers.
- **Copy kept true to the plain pages:** the colophon lists only what the site is made of today. The 404 copy no longer describes a drawing that doesn't exist yet, and the exploded views show as lists of layers.
- **Share images, the icon and the Person image** wait for the world's identity and character.
- **The copy button:** its accessible name is now its visible text in every state (WCAG 2.5.3). In the first build, the name stayed "Copy email address" while the button showed "Copied".
- **Old URLs:** the hash redirect's targets follow the new section ids, and a test checks that every target exists on the home page.
- **404:** the plan lists every sitemap page, and a test checks that each link has a name.
- **CONSTRAINTS.md, updated for the world:**
  - Every prop in the world is a claim (floor).
  - New rows: the world's chunks, an idle frame loop, the fallback poster frames, the physics, and the fonts.
  - Reworded rows: reduced motion (the camera cuts between places), keyboard (arrows aim, hold Space to charge), phone-first (the LinkedIn and Gmail in-app browsers), accessibility (label in name), and facts (props).
  - Every number stays as it was, and exception W1 is unchanged.

**Checks:**
- `npm run check`: typecheck and lint pass. `check:copy` is clean: 597 strings in 14 files, 67 facts.
- **The floor guard:**
  - It reports exception W1 as new, as designed. On the first commit of a new history everything counts as new. W1 is the exception Hossein approved on 8 Dec, carried over word for word.
  - Run against `build-1`, it lists the first build's tests that didn't come over:
    - the reduced-motion spec;
    - the play by keyboard;
    - the save-card and replay axe checks;
    - the callouts palette;
    - the pinned score bar;
    - the box-score overlap test.
  - Each one tests an interface that no longer exists. They come back as the world's interface lands: the play and reduced motion in Phase 3, the palette and the skim bar in Phase 4.
- **The build:** 12 static pages, plus llms.txt and 6 Markdown twins.
- **`check:js`:** the worst page loads 137.4 KB gzip of initial JavaScript. That's a 130.7 KB framework floor plus 6.7 KB of ours, under the W1 limit of 145.7 KB.
- **`check:jsonld`:** 61 values in 6 blocks, all on their pages.
- **`test:e2e`:** 30 of 30 pass. INP measured alone at 4x CPU read 24 ms and 40 ms in two runs; the interaction is the copy button.
- **`test:cls`:** 16 of 16 throttled first visits stay within 0.05.
- **The CV PDF:** pdftotext shows one page with a title, no hidden or screener-aimed text and no em dash. It's byte for byte the first build's fixed file.

**Failed along the way:**
- **Target size:** the first axe run failed on 4 pages. Stacked links in the unstyled lists were under WCAG 2.2's 24 px minimum target size. A minimum height on links and buttons fixed it.
- **A run I broke:** the first `test:cls` run crashed a page while I ran a screenshot script beside it and then stopped every local server, the test's own included. A clean rerun passed 16 of 16. Browser checks run alone from now on.
- **Run-together links:** a screenshot at 360 px showed two store links with no space between them ("getcryptoalert.comGoogle Play"). They're a list now.

**Flag for Hossein:** the served CV PDF's header has a work-authorization line, which is the CV's approved line. The brief says to leave that line off the site.

**Skills used:** none in this phase.
**Agents used:** none.

## 2026-12-10 · Owner answers: no football, and simple English

**Hossein's answers:**
- He doesn't play football anymore, in goal or anywhere else. His current focus is volleyball.
- The positioning line "I keep apps from conceding." goes.
- The site's copy should be simple English that anyone can grasp easily, with no football anywhere.

**What changed:**
- **The plan:** the proposed pitch, a goalkeeping scene, is out of the world.
- **The copy:**
  - "Transfer: Tehran to Padova" became "From Tehran to Padova", and "Signed for CodeBeeX" became "Joined CodeBeeX".
  - The team sheet became two plain sections, "More projects" and "Experience".
  - The Flutter Cortex caption no longer calls its drawing a tactics board.
- **The code's names**, since the repository will be public:
  - shots and concedes became hard problems and lessons;
  - the replay became the exploded view;
  - the transfer became the journey.
- **A search** of every tracked file except this log finds no football words left.
- **Next, in the Phase 1 interview:** the "Post-match notes" label isn't football, but it isn't plain English either, so Hossein decides it with the plain subtitles for Dig, Set and Spike.

**Checks:**
- Types, lint and the floor guard pass. `check:copy` is clean: 595 strings, 67 facts.
- The build, `check:js` (our code 6.7 KB) and `check:jsonld` (61 values) pass.
- `test:e2e`: 30 of 30 pass, with INP at 32 ms.

## 2026-12-10 · The world, Phase 1: the plan and the copy

**The interview:** I used the interview-me skill, asking one question at a time and attaching my guess to each.
- **Places:** home, the desk, the gym, and a door at the end. There's no route from Tehran to Padova, no university place and no pitch.
- **Order:** one weekday: home in the morning, the desk, the gym in the evening, and the door at night.
  - The light follows the story.
  - One line says where he usually is right now, from his real week. He chose the exact version after hearing that the named team and UISP's public calendars make his evenings findable.
- **Volleyball:** he's the libero for Trip2Islanda, in a UISP league, in a school gym in Padova, twice a week, since 2025. The team is named; the school isn't.
- **The team logo:** he shared the logo. Its bottom-right corner, brightened, shows a patch where Gemini puts its watermark. So the world draws a banner in the team's colours instead of using the file.
- **The gym's play:** a libero doesn't attack above the net, so his character never spikes. The visitor serves and he digs. A dig opens a hard problem from his work, and an ace opens a lesson.
- **The desk:**
  - He works at the office some days and at home on others.
  - On it: a MacBook with a monitor, Android test phones, an iPhone and a Zebra scanner.
  - Each object opens its own app and comes apart into how that app is built.
- **Home:** no game. A shelf of courses, a laptop with two side projects (neither featured) and a gaming setup.
- **Words:**
  - The world is called "Hossein's day".
  - The intro line follows his direction to show every role he works in and studies for: "I'm a software engineer. Mobile apps and web frontends are my strongest skills, and I'm now learning AI engineering."
  - The case studies keep the volleyball touches, with plain words next to them ("Dig: the problem").
  - One CV.
- **The summary he confirmed** came after two corrections:
  - I had given home a price-alert game that featured one app, which he doesn't want.
  - My wording made every desk object sound as if it opened Photo Shark.

**Written:**
- `WORLD.md`: the world plan.
- `src/content/en/world.ts`: the places, the cards, his week and the gym's text.
- `src/content/props.ts`: every prop, with its claim and source.
  - `check-copy` now fails on a drawn prop without an entry, or an entry without a prop.
  - A planted guitar and trophy failed on all three counts.
- How-it's-built layers for Inventory Genius, Yard Manager, Pricer, Multiplier Analysis and the work setup.
- The home page, as the plain document in journey order.
- `scripts/copy-deck.mjs`, rewritten: it marks every string that isn't in the copy approved on 8 Dec, read from `build-1`.

**The anti-slop copy pass (during mode):**
- It caught two sentences that weren't true:
  - "Everything on this desk is a piece of my work": the lamp and the iPhone aren't.
  - "Each app's architecture and rules": he wrote two of the CLAUDE.md guides.
- It caught two that stretched the facts: "an app I built", and "a UISP league in Padova".
- All four are fixed.

**The fact audit:** a fresh-eyes agent (general-purpose, read-only) checked about 500 claims. About 470 were clean, and it found 1 high, 4 medium and 14 low.
- **The high:** the served CV PDF's header has the work-authorization line. It stays open for Hossein.
- **The four mediums, all fixed:**
  - The work card claimed a daily spec-first practice whose evidence comes from the side project.
  - "My own apps" described two side projects, and one of them isn't an app.
  - Multiplier Analysis widened "different auth" to "each with its own sign-in".
  - The About widened two apps' results to all of his mobile apps.
- **Three of the lows came from my plain-English rewrite of approved copy.** For example, it said "I fixed all three" where the approved text said "I fixed them". Those are fixed too.
- **One finding lacked context.** The notes hadn't recorded that Hossein chose Flutter Cortex for the home laptop. They do now, and the finding's wording fix still applied.

**Checks:**
- Typecheck and lint pass.
- `check-copy` is clean: 744 strings, 71 facts and 24 props.
- The build passes, `check:js` puts our code at 6.7 KB, and `check:jsonld` checks 61 values.
- `test:e2e`: 30 of 30 pass, with INP at 16 ms.
- **The floor guard** flags one assertion line in `tests/render.spec.ts` as removed. It was rewritten for the renamed field (`postMatch` became `hindsight`, after Hossein's heading choice), and the same assertion still runs. A second flag came from a needless rewrite of a keyboard test line, which is restored.

**Failed along the way:**
- **Moving the prop claims:** a script that moved them into the registry handled 17 of the 24 props. The other 7 had nested braces and template strings, so I finished them by hand.
- **The INP test broke twice:**
  - The gym's list of hard problems added more links named "Photo Shark".
  - Then Chrome's accessible name put a space before the visually hidden ": Photo Shark".

**Skills used:** interview-me, antislop (during mode) and antislop-copywriting.
**Agents used:** 1 fact-trace auditor (general-purpose, read-only).

## 2026-12-10 · Phase 1 gate: the CV header, the gaming setup and simpler case studies

**Hossein's answers:**
- **The CV:** serve a site copy of the CV without the work-authorization line. The CVs he sends directly stay as they are.
- **Gaming:** he plays tactical shooters on a desktop PC.
- **The case studies:** rewrite them in simpler English, keeping the technical names.

**The CV:**
- I built it from a copy of the CV sources in a scratch folder, so the CV project itself stays untouched.
- Word for word, the only change is the header, which loses its work-authorization line.
- It's still one page, with the same title, no em dash and no hidden text.

**The case studies:**
- All four were rewritten with shorter sentences and plain verbs.
- Each technical name gets a short explanation the first time it appears, for example "Drift, a database library for Flutter" and "APNs, Apple's push service".
- "Playbook" left Flutter Cortex, because it's a word from American football.

**A second fresh-eyes audit:** an agent compared all 52 changed strings with the approved text and the fact base, and read the source repositories (read-only) to check the new explanations.
- **One medium:** my rewrite said the full-screen alarm moved to Kotlin. Only the full-screen intent did; Dart still draws the alarm screen.
- **Six lows,** including these:
  - "The causes:" presented three of the push failure's causes as all of them.
  - "a JSON manifest that lists what's inside" was wrong: the manifest carries the photo's details.
  - "works with any model" widened "model-agnostic".
  - "official" was added to RFC 7636's example.
- All seven are fixed, and its code-checked explanations were added for the terms I had left unexplained.

**A stale number:** the copy said Photo Shark has 47 git tags, but the repository has 48 now. The count is dropped rather than changed without Hossein's OK.

**Checks:**
- `check-copy`: 745 strings, 70 facts, 24 props.
- Types, lint and the floor guard pass.
- The build passes. `check:js`: our code is 6.7 KB. `check:jsonld`: 61 values.
- `test:e2e`: 30 of 30 pass.

**Agents used:** 1 fact-trace auditor for the rewrite (general-purpose, read-only).
