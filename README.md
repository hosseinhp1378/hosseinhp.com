# hosseinhp.com

The source of [hosseinhp.com](https://hosseinhp.com), the personal site of Hossein Hosseinpour, a software engineer in Padova, Italy.

The home page is one weekday in his life, drawn as a small low-poly model with three.js. Scrolling moves the camera through the day: home in the morning, the desk during the day, the gym in the evening and the front door at night. Each place holds the real content for one side of him.

Every page is also plain HTML, built ahead of time. The world loads after the words and only adds to them. Without JavaScript every page still reads in full, and where the world can't run, each place shows a still of itself.

## Stack

- [Next.js](https://nextjs.org) 16.5.1 with the App Router, as a static export
- React 19.3.1, and TypeScript in strict mode
- [three.js](https://threejs.org) 0.187.0 for the world
- Two open fonts, Tilt Warp and Atkinson Hyperlegible Next, cut down to the letters the site uses and served from the site
- Playwright with axe for the browser tests, and Node's test runner for the unit tests

The site was built with Claude Code (Claude Opus 5.5). Hossein set the brief and made the call at every gate. Claude Code wrote the code, ran the checks and kept the build log. The case study [How I built this](https://hosseinhp.com/work/how-i-built-this) tells the story, and [BUILD_LOG.md](BUILD_LOG.md) is the log it was written from.

## Running it

Use Node.js 22.19 or later, the oldest version that every package here supports.

```sh
npm ci
npm run dev      # the development server
npm run build    # the static site, in out/
npm run serve    # serves out/ on port 4173, the way the production host will
```

## Hosting

Cloudflare Workers serves the static export as static assets, on a route for hosseinhp.com ([wrangler.jsonc](wrangler.jsonc)). `npm run deploy` runs `npm run check:task`, then `wrangler deploy`.

## Checks

- `npm run check`: types, lint, the floor guard and the copy check.
- `npm run check:task`: all of that, then the unit tests, the build, the JavaScript budgets, the JSON-LD and Markdown twin checks, and the Playwright suite.

The floor guard (`scripts/floor-guard.mjs`) fails a change that lowers the bar in CONSTRAINTS.md, such as a silenced check, a skipped test, a loosened threshold, an em dash in the site's source or a secret. The copy check (`scripts/check-copy.mjs`) traces every number in the copy to `src/content/facts.ts`, and every prop in the world to a claim and a source in `src/content/props.ts`.

## Where things are

- `src/content/`: every word the site shows, as typed TypeScript
- `src/app/` and `src/components/`: the pages and their parts
- `src/world/`: the model, the camera, the light, the pins and the gym's play
- `scripts/`: the build steps and the checks
- `tests/`: the Playwright suite
- [CONSTRAINTS.md](CONSTRAINTS.md): the quality bar, with its budgets
- [DESIGN.md](DESIGN.md): the design, from the colours and type to how the world is drawn
- [WORLD.md](WORLD.md): the plan of the world, with a source for every prop
- [BUILD_LOG.md](BUILD_LOG.md): decisions, checks and what failed, in order
- [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md): instructions for the coding agent

## License

The code is under the [MIT License](LICENSE). These files are not, and all rights to them are reserved:

- the words: the copy in `src/content/en/`, `src/content/facts.ts` and `src/content/props.ts`, and BUILD_LOG.md, CONSTRAINTS.md, DESIGN.md and WORLD.md
- the drawings: the model of the day in `src/world/model.ts`, the exploded views in `src/world/scenes/` (all but `index.ts`, `parts.ts` and `types.ts`), the stills in `public/posters/` and the share images in `public/og/`
- the app screenshots in `public/work/`
- the CV, `public/Hossein_Hosseinpour_CV.pdf`
- the four-dot mark: `src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/favicon.ico` and `src/components/Mark.tsx`

The two fonts in `src/app/fonts/` are under the SIL Open Font License 1.1, and each one's copyright and license are in the text file next to it.
