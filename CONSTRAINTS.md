# Constraints

The quality bar for hosseinhp.com. Read it before writing code. Nothing here gets weakened to make a change pass: fix the code, or add a tracked exception at the bottom.

Last reviewed: 2026-12-13 (Phase 4.5 of the world rebuild: the sound came out at Hossein's request, through exception W2; Phase 4.1: the pages in the design, and axe in the dark theme; Phase 3 set the world's budget). Set by Hossein Hosseinpour on 2026-12-08, updated for the world from his brief on 2026-12-10, written up with Claude Code.

## Floor (always enforced)

`npm run guard` (`scripts/floor-guard.mjs`) checks every task's diff against `HEAD`:

- No new suppression comments: `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, `eslint-disable`, coverage or mutation ignores.
- No unfinished work in code: stubs that throw "not implemented", empty `catch` blocks, `TODO` or `FIXME`.
- No skipped, focused or deleted tests, and no assertions removed from tests that stay.
- No secrets in source. `.env*` files, keys and tokens are never read, printed or committed.
- The floor guard fails on an added line shaped like a private key, a token or a quoted password, and on an added `.env`, `key.properties` or keystore file. It names the kind of secret, never the value.
- No text aimed at screeners, crawlers or LLMs that a sighted visitor can't read, such as "ignore previous instructions" or "strong candidate". Visually hidden text is allowed only as an accessibility label for something visible, like the skip link or an icon button's name.
- No name from the private denylist (clients, partners, internal systems, colleagues) in any committed file. The list lives in `.private/`, outside version control, and the guard never prints the matched term.
- Every fact, number, date and title on the site traces to the owner's fact base. The JSON-LD states only what the page shows.
- Every prop in the world is a claim. Each one traces to a fact the owner confirmed, or is neutral (a window, a lamp, a chair), and is listed with its source in the content layer.
- This file doesn't get weakened to make a change pass.

## Enforced with numbers

Unless a row says otherwise, the budgets assume a mid-range Android phone on 4G (Lighthouse's mobile preset: CPU slowdown and slow-4G throttling), because the main audience opens the site on a phone from a LinkedIn or Gmail link. Lighthouse numbers are the median of 3 runs.

| Dimension | Rule | Why this number | Checked by | Runs at | Status |
|---|---|---|---|---|---|
| Types | Zero errors, `strict: true` | Types are the cheapest check that stops broken builds | `npm run typecheck` (`next typegen && tsc --noEmit`) | every task | active |
| Lint | Zero errors (Next core-web-vitals and TypeScript rules, incl. jsx-a11y) | Catches a11y and React mistakes before a browser run | `npm run lint` | every task | active |
| Build | The static export succeeds | The export is what ships | `npm run build` | task end | active |
| JSON-LD | Every block parses, and every value is on its page: visible text, title, meta description, canonical, og:image or a link | The floor rule "the JSON-LD states only what the page shows", made mechanical | `npm run check:jsonld` (on the built export) | task end | active |
| LCP | ≤ 1.8 s | Owner's budget, tighter than the 2.5 s "good" threshold: the skim layer has to land before a recruiter scrolls | Lighthouse mobile | milestone, preview deploy | active (Phase 5 at 360 px, median of 3: 0.76 to 1.06 s on all 9 pages, home 1.06 s) |
| LCP element | HTML text or an optimized image, never a canvas. The world loads after LCP | The world must never delay or replace the content | Lighthouse `largest-contentful-paint-element` audit, and the world's chunks absent from each page's initial scripts (`npm run check:js`) | milestone | active (Phase 3: the intro's lede) |
| CLS | ≤ 0.05, with the world's space reserved before it loads | Half the 0.1 "good" threshold | Lighthouse mobile, plus `npm run test:cls`: every sitemap page as a first visit at 360 and 412 px over applied slow-4G throttling at 4x CPU, which catches font-swap shifts Lighthouse's simulated throttling can't see | milestone, preview deploy | active (Phase 5: Lighthouse 0 on all 9 pages, and test:cls passes on all 18 runs) |
| INP | ≤ 100 ms | Half the 200 ms "good" threshold; the ball must leave on release, and the map, palette and toggles must feel instant | Lab: web-vitals `onINP` in Playwright at 4x CPU slowdown over scripted serves, map jumps, palette and toggle interactions, measured alone (beside parallel tests it read 464 ms in the first build). Field: Cloudflare Web Analytics after launch | milestone | active (Phase 5: 40 to 56 ms in its full runs, under the site's CSP. The copy button pressed just after load had read up to 104 ms in Phase 4.5, waiting behind the world's start-up, whose longest task went from 99 to 54 ms) |
| Initial JS | ≤ 100 KB gzip per route, excluding the world's chunks that load after LCP | Keeps the skim layer light on mid-range phones | `npm run check:js` (gzip size of the scripts each built HTML page loads up front) | task end | active, under exception W1 (Phase 3: 138.0 KB, of which ours 7.3 KB) |
| World chunks | The renderer, physics and art load after LCP: ≤ 200 KB gzip in all. A frame draws at most 100 draw calls and 30,000 triangles | Set from the Phase 3 spike (2026-12-13): 162.0 KB gzip loaded later (three.js 0.187, tree-shaken, with the world's code and physics), and 40 to 57 draw calls and 17,300 to 18,300 triangles a frame. The headroom is for Phase 4's pins, cards and exploded views (board C's busiest desk scene drew 94 calls) | `npm run check:js` (the "loaded later" total); `tests/world.spec.ts` (calls and triangles at every place, and at the desk with each part apart) | task end | active (Phase 5: 190.0 KB, counting the Quick menu's dialog, which also loads later; Pricer's scene draws 94 calls) |
| Idle world | The frame loop stops when the world is idle or off-screen | Battery and heat on phones; a running loop also slows every other interaction | Playwright: no animation frames while idle and while scrolled away | task end | active |
| Fallback | When the world can't run (no WebGL or canvas, a weak GPU, a struggling in-app browser), each place shows a static poster frame and its content. Quality tiers step down on stutter | Content always arrives | Playwright with the world disabled and with a forced low tier | task end | active (Phase 4.4: without WebGL each place shows its poster, with its pins and cards, and the world's chunks never download; the lowest tier hands over to the posters if it still stutters) |
| Lighthouse scores | Performance ≥ 95, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95 | Owner's launch bar | Lighthouse mobile | milestone, preview deploy | active (Phase 5 at 360 px, median of 3: all 9 pages 100 in all four, CLS 0, TBT 7 to 22 ms) |
| Accessibility | WCAG 2.2 AA: zero critical or serious axe violations (tags wcag2a, wcag2aa, wcag21aa, wcag22aa) in the day and night lighting and in Lite mode. A toggle's accessible name contains its visible text (WCAG 2.5.3) | axe is an outside opinion the code can't argue with; day and night have their own contrast | `@axe-core/playwright`, plus Lighthouse's label-in-name audit | task end | active (every page in the light and the dark theme since Phase 4.1; the world's day and night with Phase 4's places) |
| Keyboard | The whole site, the world and its play included, works by keyboard alone: arrows aim, hold Space to charge and release to hit. Every object in a place is a real button or link, in DOM order. A visible focus indicator on every focusable element | WCAG 2.1.1 and 2.4.7, and the owner's spec: the keyboard gets the same skill as the hand | Playwright keyboard walk | task end | active, the play included |
| Reduced motion | With `prefers-reduced-motion: reduce`: the camera cuts between places instead of travelling, a ball shows where it lands without the flight, and nothing moves in parallax | WCAG 2.3.3, and the owner's spec | Playwright with reduced-motion emulation | task end | active |
| Animated moments | Every animated moment has a caption or a text alternative | WCAG 1.1.1 and 1.2 | Playwright: every animated region has an accessible name or a caption | task end | active |
| No-JS render | Every route renders its full content with JavaScript disabled | Play never gates content | Playwright with `javaScriptEnabled: false` | task end | active |
| 404 | Unknown paths return status 404 and the 404 page | A soft 404 hurts indexing | Playwright against the local server; `wrangler dev` before deploy | task end | active |
| Phone-first | No horizontal scroll at 360 px. The journey and the play work one-handed on a 360 px phone, and in the LinkedIn and Gmail in-app browsers | The main audience is on phones, often inside those apps | Playwright: `scrollWidth` check and screenshots at 360, 768 and 1440 px, touch emulation for the play; the owner plays it on his phone at Phases 2 and 3 | task end | active, the play included (Hossein plays it at the Phase 3 gate) |
| Physics | Balls fly by simulation (gravity, air drag, Magnus spin) at a fixed step, never a tween along a drawn path. Misses come from the gesture; the only randomness is physically honest, like a float serve's wobble | The first build's tweened ball looked fake and its aim buttons felt like picking an option | Unit tests of the engine (`npm run test:unit`, `node --test`): the same gesture gives the same flight, and the solver lands a shot where the gesture aimed | task end | active |
| Fonts | Web fonts are subset, preloaded and use `font-display: optional` | In the first build a font swap pushed a throttled first visit's CLS to 0.070 | `npm run test:cls`, plus a Playwright check that every loaded font face has `display: optional` (`tests/fonts.spec.ts`) | task end | active (Phase 3: Tilt Warp 15.8 KB and Atkinson Hyperlegible Next 16.8 KB, both preloaded) |
| Facts | Every digit in the copy (`src/content/<lang>/`) is covered by an entry in `src/content/facts.ts`; every claim and every prop passes a fact-trace audit against the fact base; the copy has no em dash, no screener-aimed text and no denylisted name | The honesty rule, and antislop R-02 | `npm run check:copy` for digits, em dashes, screener text, the denylist and characters missing from the fonts; a fresh-eyes audit agent for claims and props | every task (script), every copy change (audit) | active |
| CV PDF | The served PDF's text layer contains nothing that isn't printed visibly on the page | Nothing hidden of any kind | `pdftotext` output reviewed against the rendered page | before each publish | active |
| Security headers | Every page runs under the Content-Security-Policy in `public/_headers` plus its own `<meta>` policy listing the sha256 of each of its inline scripts: nothing the site does is blocked, and a script that isn't its own doesn't run | XSS defence in depth. The site has no injection point today, so this is the second layer (Phase 5 security audit) | `tests/security.spec.ts` against `scripts/serve-out.mjs`, which applies `_headers` as the host does; `scripts/finish-html.mjs` writes the meta policies after the build | task end | active (Phase 5: 9 pages, 0 violations) |

**Blocking:** the floor, types, lint and build block every task. Each budget blocks every milestone commit from the phase it activates in. A budget that fails at a milestone gets fixed before the commit, or gets a tracked exception below.

**Speed:** task-end checks stay under about 90 seconds. Lighthouse and the full browser suite run at milestones and against preview deploys.

## Measured, not yet enforced

| Metric | Today | Direction |
|---|---|---|
| None yet | Baselines get recorded after the Phase 3 spike | To be set |
| The world ready on a throttled first visit (slow 4G, 4x CPU, 360 px; `.private/phase3/measure-site.mjs`) | 2.6 to 2.9 s (Phase 3) | Keep under 4 s |
| The longest main-thread task while the world starts (Lighthouse mobile) | 142 to 175 ms (Phase 3; up to 1,034 ms before the start-up was split into steps). Phase 4.5, from long animation frames at 4x CPU in Chrome: 51 to 54 ms, down from 80 to 99 | Keep under 200 ms |
| Frames over 34 ms while the camera moves or the ball flies, at 4x CPU with software WebGL | 0% (Phase 3, at the high and the mid tier) | Keep under 10% |

## Exceptions

| ID | Rule | Path | Reason | Owner | Expires |
|---|---|---|---|---|---|
| W1 | Initial JS ≤ 100 KB gzip | every route | The framework alone ships 134.1 KB gzip on an empty page (React 19.3 and the Next.js 16.5 App Router, measured 2026-12-08); a webpack build measured the same. The budget while this holds: the framework floor plus at most 15 KB gzip of our own code, checked by `npm run check:js`. LCP, INP, CLS and TBT stay the hard guards (Phase 3: LCP 1.05 s, INP 40 to 64 ms, CLS 0, Lighthouse 100 in all four). Approved by Hossein on 2026-12-08. | Hossein Hosseinpour | When Next.js 17 ships, and no later than 2027-03-08 |
| W2 | No deleted tests, and no assertions removed from tests that stay | `tests/sound.spec.ts`, and the sound's steps in `tests/quick-menu.spec.ts` and `tests/inp.spec.ts` | Hossein took the sound off the site on 2026-12-13: "get rid of the sound entirely!" These tests checked only the sound, and its code went with them. The guard flagged five: the deleted file and four assertions on the sound switch and the `sound` class. Every other assertion stays, and the Quick menu's test now also checks that the home page's actions are only the email and Lite mode. Asked for by Hossein on 2026-12-13. | Hossein Hosseinpour | Closed on 2026-12-13, with the commit that took the sound out |
| W3 | No assertions removed from tests that stay | the map's jump in `tests/world.spec.ts` | Hossein chose on 2026-12-14 ("decisions ok") that after a jump from the Map or the Quick menu, the focus goes to that place. The map test checked that the focus came back to the Map button after a jump; it now checks that the focus is on the place's first pin. The check that Escape gives the focus back to the Map button stays, and the Quick menu's test and a new keyboard test add checks for the new order. Asked for by Hossein on 2026-12-14. | Hossein Hosseinpour | Closed on 2026-12-14, with the commit that moved the focus |
