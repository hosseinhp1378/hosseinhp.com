# Design: Miniature

Written 2026-12-12 from board C, version 3. Hossein picked this direction on 2026-12-12 ("very nice"). He kept its figure and OK'd the label "CLAUDE.md" in one exploded view. Two details were settled at review, the dark-scheme edge and the pins' colours (section 13, items 4 and 5).

**Status:** approved by Hossein at the Phase 2 gate on 2026-12-12 ("lgtm"). He picked the mark on 2026-12-13: the four dots (section 4).

This file is the art direction for hosseinhp.com from Phase 3 on. It's written for the people and coding agents who build the real site. Every value comes from the board unless a line says otherwise. Where the board doesn't decide something, this file says **Open** and points to an item in section 13.

Before you use it:
- CONSTRAINTS.md wins over this file. Nothing here weakens it.
- Copy lives in `src/content/`. The board copies strings in; the site imports them. Never type copy into a component.
- Every prop is a claim. Draw nothing that isn't registered in `src/content/props.ts`.
- Play never gates content. Every word in the world is also plain HTML, and the world is progressive enhancement on top.

## 1. Direction

**Miniature.** A small low-poly 3D model of one weekday on one base: his home, the office desk, the school gym and his front door. One sun crosses the sky, and lamps come on at night. A camera films the model, and the visitor's scroll moves it from place to place. Calm paper UI sits around the world.

- **Source:** `.private/concepts/phase2/c-miniature/board-v3.html`. Its notes are `V2-NOTES.md` and `V3-NOTES.md` in the same folder, and its screenshots are in `shots-v3/`. The board's own spec sheet, under the world, gives the reasons; this file keeps the rules.
- **Why it suits him** (board, section 1): it's small and tactile, like a model kit or a board game on a table. Parts that come apart show how his apps are built without a claim in words. The gym's serve gives Phase 3's physics a real 3D stage.
- **Why it suits recruiters:** the bar and every word are HTML and arrive before the model.
- **Antislop dials** (board, section 12): Energy 2 (the world says hello, the UI stays quiet). Rhythm 2 (four places share one frame and differ by light, camera and play). Motion 3 (the camera is the point; every move answers a scroll or a tap, and all of it cuts or stops with reduced motion).

## 2. Tokens

### UI colours

| Token | Light | Dark | Role |
|---|---|---|---|
| `--ground` | `#E5E9E3` | `#0F1522` | Page background, footer |
| `--paper` | `#FBFAF6` | `#182032` | Surfaces: bar, panels, cards, buttons, pins, dialog |
| `--paper-2` | `#F1EFE8` | `#1F2940` | Hover and pressed fills, callouts |
| `--ink` | `#1B2333` | `#F2EDE3` | Text; inverted chips (an open pin, the marked layer, map numbers, "You are here") |
| `--ink-2` | `#4A5366` | `#AEB7C8` | Quiet text: role, meta, time labels, hints, captions |
| `--hair` | `rgba(27, 35, 51, 0.18)` | `rgba(242, 237, 227, 0.2)` | Dividers, quiet button borders, project boxes. Decorative only |
| `--edge` | `#1B2333` | `#6E7B96` | 1.5 px borders: the edge that shows where a control or a block is. At least 3:1 against `--paper`, `--paper-2` and `--ground` |
| `--depth` | `#1B2333` | `#05080F` | The hard bottom "thickness" under blocks. A shadow, so it needs no contrast |
| `--accent` | `#E9661F` | `#F47B36` | The Email button only. It's the libero's orange: in the world, only Hossein wears it |
| `--on-accent` | `#1B2333` | `#12182A` | Text on the accent |
| `--plate` | `#E9D49E` | `#E2C989` | The letterbox's email plate |
| `--plate-ink` | `#2A2114` | `#2A2114` | Text on the plate |
| `--focus` | `#1B2333` | `#F2EDE3` | Focus outline |
| `--focus-2` | `#E9661F` | `#F47B36` | Outer focus ring |

- **Schemes:** `data-theme` on `<html>` is `auto` (follows `prefers-color-scheme`), `light` or `dark`, and `color-scheme` follows it. The choice is remembered in `localStorage` when storage works; wrap every read and write in try/catch. The world's light never follows the UI scheme: it follows the time of day (section 5).
- **Fixed colours.** These are the same in both schemes, because they sit on the model or belong to it:
  - the stage before its first frame: `#E9D8C8` (no still of the place while it loads: Hossein, 2026-12-14; the hints wait for the first frame);
  - stems and dots: ink `#1B2333`, fill `#FBFAF6`; the plate's stem `#6B5420`, fill `#E9D49E`;
  - the scoreboard: board `#121722`, cells `#1C2333`, edge `#05080F`, text `#F5EBD6`, side text `#D9D2C4`, digits `#FFB066`, result line `#FFD2A6`;
  - scene labels: `#1B2333` on `#FBFAF6`; marked `#FBFAF6` on `#1B2333`; "off in the story" `#4A5366` on `#E5E9E3` with a dashed border;
  - the availability dot: `#2E8B57`. It marks a real state (open to new roles);
  - the cut dim: black at 55%; the dialog backdrop: `rgba(15, 21, 34, 0.55)`.
  - pins: `#FBFAF6` fill with `#1B2333` text and edge, in both schemes, like the stems and the scene labels. They sit on the model, whose light follows the time of day, not the scheme. The board still gives them the scheme's tokens; port them fixed. Settled (13.4).
- **Radii:** `--r-s` 6 px (buttons, map rows, project boxes, callouts) and `--r-m` 12 px (panels, the dialog). Pins 999 px; tab pins 8 px 8 px 0 0; the plate and scene labels 4 px; the scoreboard 8 px.
- **Thickness.** UI blocks are drawn like the model's parts: a 1.5 px `--edge` border and a hard `--depth` shadow with no blur. Buttons and the bar `0 3px 0`, panels `0 4px 0`, pins `0 2px 0`, the dialog `0 5px 0`. A pressed button sinks: `translateY(2px)` with `0 1px 0`. Quiet buttons (Close) have no shadow and a `--hair` border.
- **Focus:** on `:focus-visible`, `outline: 3px solid var(--focus); outline-offset: 2px; box-shadow: 0 0 0 6px var(--focus-2); border-radius: 4px`. The court has its own: `3px dashed #F5EBD6`, offset 4 px.
- **Ease:** `--ease-out: cubic-bezier(0.2, 0.7, 0.2, 1)`. A button press takes 90 ms, hover fills 120 ms, overlay fades 200 ms.
- **Bar height:** `--bar-h` is measured from the bar at run time: 117 px at 390x844, 76 px at 1440x900. The 96 px in the stylesheet is only a default.

### World palette

Every surface in the model is one paint from this box, painted per face as vertex colours, with no textures. Six paints are in the box but unused in v3.

| Paint | Hex | Used for |
|---|---|---|
| plasterIn | `#F1EADF` | Inside walls; the hall's back wall at the door |
| ochre | `#D6A24C` | The house's outer walls (Padova); one badge rim |
| pink | `#E3B4A0` | The office's outer walls |
| oak | `#B98A5B` | Floors (home, the office's side room, the hall), the shelf, the wall bars |
| oakDark | `#8C6744` | Floor seams, shelf brackets, sofa feet |
| stone | `#CEC7B8` | Building bases, window sills, the doorstep |
| ink | `#1C2436` | Wall caps (the cut face), lamp bodies, net strands, the scoreboard housing, phone stands |
| navy | `#22305A` | Team kit, his shorts, one badge rim, ball panels |
| cream | `#F3E8D2` | Window and door frames, court lines, the plinth band, his day shoes, badge faces, ball panels |
| teal | `#36897F` | The court; one badge rim |
| slate | `#466A7E` | The gym floor around the court |
| sage | `#8DA196` | The gym walls' lower band |
| wallUp | `#E8E2D5` | The gym walls above the band |
| orange | `#E9661F` | His top, in every place; ball panels |
| skin | `#C48B67` | His skin |
| hair | `#2A201B` | His hair |
| trousers | `#2C3446` | His day trousers |
| device | `#2A2C33` | Device bodies, the gaming desk, the chair's base |
| device2 | `#43464F` | Device parts, the chair's seat |
| metal | `#C3C7CD` | The MacBook, his laptop |
| brass | `#C79A45` | The letterbox, the door handle |
| sofa, sofaLight | `#55788A`, `#6A8D9E` | The sofa and its cushions |
| green | `#2E5848` | The front door |
| white | `#F5F2EB` | The window glass's base, net bands, kit shoes, light fittings |
| grey | `#8A8F98` | Net posts, the chair's column, gym light housings |
| plinthTop, plinthSide | `#D7CFBF`, `#1C2436` | The base |
| desk, deskLeg | `#EFECE6`, `#7D828B` | The office desk |
| red | `#C8402B` | The Zebra's scan window, the net's antenna stripes |
| Unused in v3 | plaster `#EEE5D5`, ochreLow `#C58F3E`, terracotta `#B65638`, terracottaDark `#8F4430`, stoneDark `#A39B8C`, sand `#D8C6A4` | Port only if a new part needs one |

- Small details carry their own hex in the board's code: the office floor `#D5C7AE`, the door's panels `#376A57`, the plate's face `#E3C77F` and slot `#6B5420`, lamp glass `#FFF1D0`, the envelope `#EFE4CB` with its flap `#C9B68E`, the teammates' skin `#B78462` and hair `#3A2C22`, knee pads `#C9CDD3`, the aim ring `#FBF4E4`, the ball's shadow `#05070C`.
- Screens are unlit, so they read as switched on, and use their own colours. They dim to 92% as the windows light up at night.
- The banner is the only texture: a 1024x220 canvas with a navy `#22305A` ground, an orange `#E9661F` stripe, a cream `#F3E8D2` line, and "Trip2Islanda" in cream Tilt Warp at 118 px.

### Contrast

WCAG 2 ratios, computed from the hex values:

| Pair | Light | Dark | Needs |
|---|---|---|---|
| `--ink` on `--paper` | 15.06 | 13.94 | 4.5 |
| `--ink` on `--ground` | 12.81 | 15.64 | 4.5 |
| `--ink-2` on `--paper` | 7.39 | 8.06 | 4.5 |
| `--ink-2` on `--paper-2` | 6.71 | 7.18 | 4.5 |
| `--ink-2` on `--ground` | 6.28 | 9.04 | 4.5 |
| `--on-accent` on `--accent` (Email) | 4.78 | 6.50 | 4.5 |
| `--plate-ink` on `--plate` | 10.84 | 9.77 | 4.5 |
| `--focus` outline on `--ground` | 12.81 | 15.64 | 3 |
| `--focus-2` ring on `--ground` | 2.68 | 6.72 | 3 |
| `--edge` on `--paper` | 15.06 | 3.82 | 3 |
| `--edge` on `--paper-2` | 13.67 | 3.41 | 3 |
| `--edge` on `--ground` | 12.81 | 4.29 | 3 |

| Fixed pair | Ratio | Needs |
|---|---|---|
| Scoreboard text `#F5EBD6` on `#121722` | 15.14 | 4.5 |
| Scoreboard side text `#D9D2C4` on `#121722` | 11.92 | 4.5 |
| Scoreboard digits `#FFB066` on `#1C2333` (large) | 8.71 | 3 |
| Scoreboard result line `#FFD2A6` on `#121722` | 12.82 | 4.5 |
| Scene label, and marked label | 15.06 | 4.5 |
| Scene label off in the story `#4A5366` on `#E5E9E3` | 6.28 | 4.5 |
| Plate stem `#6B5420` on `#E9D49E` | 4.93 | 3 |
| Availability dot `#2E8B57` on light and dark paper | 4.06, 3.83 | 3 |
| Banner cream on navy | 10.55 | 4.5 |
| Court focus ring `#F5EBD6` on the court `#36897F` | 3.52 | 3 |

- Every text pair passes AA. The tightest is the light Email button, at 4.78.
- In light, the orange outer focus ring is 2.68 on the ground and 3.15 on paper. The 3 px ink outline carries the focus; never ship the orange ring alone.
- In dark, the board's edge `#05080F` was 1.23 on paper and 1.10 on the ground, so controls lost their edge. Settled (13.5): the border is `#6E7B96` in dark, and the thickness keeps `#05080F` as `--depth`.
- `--hair` is about 1.4 on light paper: decorative. Nothing may depend on it.
- The model's light changes with the time of day, so anything with text on the model needs its own plate behind the text: pins, scene labels, the scoreboard. CONSTRAINTS asks for axe runs in the day and night lighting.

## 3. Type

Two families, both OFL and variable:

- **Tilt Warp** (axes XROT and YROT, -45 to 45; one weight, 400). Display only: the name, place headings, card and map headings, the scoreboard's digits and side numbers, card metrics, the gym's result heading, document headings, and the banner. Its YROT axis turns letters in 3D, so a heading leans the way the camera frames its place: the type comes from the same idea as the world. XROT stays 0.
- **Atkinson Hyperlegible Next** (weights 200 to 800; the site uses 400, 700 and 800). All reading text and the UI. It was drawn for legibility: I, l and 1 differ, and so do 0 and O, so the email address, dates and numbers read cleanly on a small phone in an in-app browser.
- **Stacks:** display `"Tilt Warp", "Atkinson Hyperlegible Next", system-ui, sans-serif`; text `"Atkinson Hyperlegible Next", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. The body is `400 1rem/1.55` in the text stack.
- **Heading tilt (YROT):** the name -8, Home 12, My desk -10, Volleyball 0, Contact -12. Set per place with a custom property (the board uses `--yr` and `--yrot-h1`).

### Scale

Sizes at a 16 px root. "Wide" means a viewport 1000 px wide or more.

| Role | Family, weight | Size | Line height | Notes |
|---|---|---|---|---|
| Name (intro h1) | Tilt Warp 400 | `clamp(2.4rem, 9vw, 5.6rem)`, 38.4 to 89.6 px | 0.98 | Letter spacing -0.01em; max 14ch |
| Lede | Atkinson 400 | `clamp(1.0625rem, 2.6vw, 1.375rem)`, 17 to 22 px | 1.45 | Max 46ch |
| Now line, tour line | Atkinson 400 | 0.9375rem, 15 px | 1.55 | `--ink-2`, max 60ch; the now line's first sentence is bold in `--ink` |
| Bar name | Tilt Warp 400 | 1.0625rem (17 px); wide 1.125rem (18 px) | 1.1 | Letter spacing 0.005em |
| Bar role, meta | Atkinson 400 | 0.78125rem (12.5 px); wide meta 0.8125rem (13 px) | 1.15, 1.3 | `--ink-2`; the availability is 700 in `--ink` |
| Bar headline (wide only) | Atkinson 400 | 0.8125rem, 13 px | 1.35 | Max 62ch |
| Place heading (h2) | Tilt Warp 400 | 1.875rem (30 px); wide 2.5rem (40 px); the gym on phones 1.625rem (26 px) | 1.05 | YROT per place |
| Time label | Atkinson 700 | 0.875rem, 14 px | | `--ink-2`, on the heading's baseline |
| Place words | Atkinson 400 | 1rem; the gym on phones 0.9375rem | 1.55; the gym on phones 1.45 | Max 60ch; 8 px between paragraphs (the gym on phones 6 px) |
| Hint | Atkinson 400 | 0.9375rem | | `--ink-2` |
| Card heading (h3) | Tilt Warp 400 | 1.5rem, 24 px | 1.1 | |
| Card metric | Tilt Warp 400 | 1.5rem | 1 | Its label sits beside it in text |
| Card text | Atkinson | callout 700 at 1rem; layers 0.9375rem; caption 0.875rem; note 0.8125rem; role and period 0.9375rem | | Small text in `--ink-2` |
| Gym result heading | Tilt Warp 400 | 1.25rem, 20 px | 1.15 | The tag above it is 0.8125rem 700 `--ink-2`; the outcome line is 700 |
| Buttons | Atkinson 700 | 0.9375rem, 15 px | 1 | |
| Pins | Atkinson 700 | 0.8125rem (13 px); tabs 0.75rem (12 px); the plate 0.9375rem | 1 | |
| Scene labels | Atkinson 700 | 0.8125rem | 1.15 | |
| Scoreboard | Atkinson | 0.75rem (12 px); phones 0.6875rem (11 px) | 1.2 | Labels 700 |
| Scoreboard digits | Tilt Warp 400 | 1.75rem (28 px); phones 1.5rem (24 px) | 1 | Tabular figures; side numbers 0.9375rem (phones 0.875rem) |
| Map heading | Tilt Warp 400 | 1.75rem, 28 px | 1.05 | Place names 1.25rem; the now line 0.9375rem; chips 0.8125rem 700; numbers 800 |
| Document h2 (About) | Tilt Warp 400 | `clamp(1.9rem, 6vw, 3rem)`, 30.4 to 48 px | 1.02 | |
| Document h3 | Atkinson 700 | 1.125rem, 18 px | 1.3 | Paragraphs max 68ch |
| Footer | Atkinson 400 | 0.9375rem | 44 px | |

No all-caps labels and no wide tracking anywhere.

### Loading

- **Production:** self-host both as woff2, subset to the characters in use, preload them, and set `font-display: optional` (CONSTRAINTS, Fonts). `npm run check:copy` already reports characters missing from the fonts.
- **Measured on the board** (Latin woff2 from Google Fonts): Tilt Warp 68.7 KB and Atkinson 34.0 KB; measure.mjs counts 100.3 KB for the two files. A Tilt Warp subset should land well under 20 KB, but that's an estimate, not a measurement. Keeping only the YROT axis (XROT is always 0) might cut it further; also not measured.
- **The banner** draws Tilt Warp into a canvas, so the world waits for `document.fonts.ready` before it draws the banner. With `font-display: optional` the face may not load on a first visit. **Open** (13.10).
- The board loads both fonts from Google Fonts with `display=swap`. That's for the board only.

## 4. The mark

**Four dots.** In Morse code, H is four dots, and his day has four places. The orange dot is him: in the bar it sits on the place on screen. Hossein picked it on 2026-12-13 ("my logo should be the morse code 4 dots!"), from the alternatives in `.private/concepts/phase2/marks/` (option 1, in a row). It replaces the board's arrows-H, which he turned down at the Phase 2 gate.

- **The mark** (`src/components/Mark.tsx`, a 64x64 viewBox): a paper block with the UI's edge and thickness, and four dots.
  - the thickness: `<rect x="2" y="5" width="60" height="57" rx="13" fill="#1B2333"/>`;
  - the block: `<rect x="3" y="3" width="58" height="55" rx="12" fill="#FBFAF6" stroke="#1B2333" stroke-width="2"/>`;
  - the dots: flat-shaded octagons, radius 4.9, at x 13.25, 25.75, 38.25 and 50.75 on y 30.5. Each is split into a lit half facing the upper left and a shaded half, like the world's faces: ink dots `#3A4660` and `#1B2333`; the orange dot `#F47B36` and `#C9561A`.
- **In the bar:** 30 px on phones and 34 px on wide screens, before the name, inside the link to the intro. It's decorative (`aria-hidden`): the name beside it says who it is.
- **The orange dot moves.** `data-at` on the SVG (0 home to 3 the door) says which dot is orange, and CSS paints it. The world sets it to the nearest place as the camera travels: home above the first place, the door past the last. Without the world (no JavaScript, Lite mode) it stays on home.
- **Tab and home-screen icons** (`src/app/`, picked up by Next.js):
  - `icon.svg`: a 16x16 flat version, with the block's edge 1.5 px wide and four dots 2.5 px across, the first in `#E9661F`;
  - `favicon.ico`: 16, 32 and 48 px renders of `icon.svg`;
  - `apple-icon.png`: 180 px, the faceted dots on a full-bleed paper square (iOS rounds the corners).
  - `node scripts/render-icons.mjs` renders the last two from `icon.svg` and the mark's geometry.
- Its colours are fixed: the mark doesn't change with the scheme.
- **Status:** settled (13.3).

## 5. How places are drawn

### Style

- **Lens:** real perspective through a long lens, 20 to 40 degrees across the short side of the screen. It should look like a photo of a model taken from one step back, not like a game camera.
- **Faces:** low poly and flat shaded, one paint per face. Static geometry is merged into a few vertex-coloured buffers: one lit mesh (Lambert) for every solid part; unlit meshes for screens, window glass and lamps; and an invisible mesh that only casts shadow, for the ceilings.
- **Model language:** roofs are lifted off. Every wall top has a thin ink cap (`ink`, 0.045 m), the cut face of an architect's model. Walls are two half-thickness layers, outside paint and inside paint. The side of a building that faces the camera is cut low, at 0.6 to 1.1 m.
- **Light gets in by the windows.** Home and the gym keep invisible ceilings that cast shadow (at 3.25 m and 7.6 m), so the sun enters only through windows. That's where the morning patch on the home floor and the evening bars in the gym come from. The office has no ceiling, so the noon sun falls straight onto the desk.
- **Scale:** the world is in metres; the court is 9 by 18 m and the net 2.43 m. The desk's devices are built 2 to 2.5 times their real size, so a phone is still about 20 by 40 px on a 360 px screen. The ball is drawn at a 0.22 m radius, about twice its real size.
- **No words in the canvas.** Names are HTML pins with a stem to the part. The banner's lettering is the only text in the model.
- **One mesh per pinned prop.** Every pinned prop, every desk device and the figure carry `userData.prop` with their id, so a ray can name them and an exploded view can lift them.
- **Materials:** lit parts use vertex colours under Lambert. Screens, window glass and lamp glass are unlit. Window glass goes from the sky `#CFE3F1` by day to warm rooms `#FFC772` at night, and lamp glass from off `#8C8F96` to on `#FFF1D2`. The envelope is unlit, so it stays cream at night. Output is sRGB with neutral tone mapping, at exposure 1.0.

### Base

- One plinth under everything: a rounded rectangle from x -32.5 to 19.6 and z -20 to 13.6 (52.1 by 33.6 m), with a 3 m corner radius, 1.3 m deep. Its top is `#D7CFBF` and its sides `#1C2436`, with a cream band (`#F3E8D2`, 0.1 m tall) just under the top edge.
- It stands on a floor plane that only shows shadow (opacity 0.16), 1.3 m below the top, like a photo backdrop. The background colour comes from the light key below.
- **Axes:** x points east, z south and y up. Bearings are compass directions, from north (-z) towards east (+x).

### The places

Props are named by their id in `src/content/props.ts`.

**Home, morning.** A house from x -29.4 to -22.6 and z -4.6 to 4.6. Its walls are 3.25 m tall, ochre outside and plaster inside, on a stone base with an oak floor.
- The living room, the south half, is cut open: the south wall, and the west wall's south half, stop at 0.62 m.
- The east wall has the morning window (z 1.5 to 3.7) and a second window. The north facade has the front door's opening and two windows. An inner wall at z 0, behind the sofa, has a doorway to the hall.
- Props: the sofa (`sofa`) against the inner wall; the shelf (`shelf`) above it at 1.74 m, with three hexagonal course badges on stands (rims teal, navy and ochre; cream faces; no logos, no text); a floor lamp (`lamp`), off; the gaming setup (`gaming`), with a dark desk, a monitor that's off, a keyboard and a mouse on a pad, a headset on a stand, and a PC tower with one small light; the windows (`window`).
- Him: on the sofa, with his laptop (`laptop`) on his lap.

**Desk, day.** An office from x -14.5 to -3.5 and z -1.2 to 4.2. Its walls are 3.3 m tall, pink plaster outside.
- The desk room, east of an inner wall at x -10.6, has no ceiling, and its south and east walls stop at 0.6 m. The north wall has a wide window behind the desk. A side room to the west has an oak floor and its own windows.
- Props: the desk, 2.5 by 0.9 m (not registered: 13.2); the chair (`chair`); a desk lamp (`desk-lamp`), off; the windows (`office-window`); the monitor with three browser tabs (`tab-parts-creator`, `tab-pricer`, `tab-multiplier-analysis`); the open MacBook (`macbook`); two Android phones on stands with their screens on (`phone-photo-shark`, `phone-yard-manager`); the iPhone lying face down, whose square camera block says which phone it is (`iphone`); the Zebra handheld, with a raised scan head and a red window (`zebra`).
- Him: at the desk, his hands on the MacBook.

**Gym, evening.** A school hall from x -0.6 to 17.4 and z -17.5 to 10. Its walls are 7.6 m tall, with a sage band up to 2.1 m and plaster above. The roof is lifted off, and an invisible ceiling casts shadow.
- The court (`court`) is centred at x 8.4: teal, 9 by 18 m, on a slate floor, with cream lines 0.08 m wide. The net is at z -4.5, the baselines at 4.5 and -13.5, and the attack lines 3 m either side of the net.
- Five high windows (3 m wide, 3.7 to 5.7 m up) run along the west wall. The south wall, towards the camera, stops at 1.1 m. Wall bars stand in four sections on the east wall. The net has posts 5.5 m either side of the centre, a top band at 2.4 m, and red and white antennas.
- Six hanging lights hang over the two sidelines (x 8.4 plus or minus 4.5; z -11, -4.5 and 2). None hangs between the server and him, so none can hide him or the ball (not registered: 13.2).
- On the north wall: the banner (`banner`) and the scoreboard's housing (`scoreboard`).
- Three teammates in navy, half ready, with no faces and no numbers (not registered: 13.2).
- Him: the libero, in his orange kit (`jersey`), ready in the back court at (8.4, -11.2). The serve starts behind the near baseline, at (8.75, 2.55, 5.8).
- The school is never named.

**Door, night.** The house's north side, at x -25.8, z -4.6.
- A stone step and a cream frame. The green door (`front-door`) is open inward, and the hall behind it is lit from inside (not registered: 13.2).
- The brass letterbox (`letterbox`) is on the wall to the left of the door, as seen from outside, with the email plate above its slot. A porch lamp above it puts the light where the email is (not registered: 13.2).
- Him: in the doorway, holding the envelope with his CV (`envelope`).

**The rule:** every prop the world draws has an entry in `src/content/props.ts` with its claim and source, and `check-copy` fails otherwise. A prop that says something about him needs his OK before it's drawn. A neutral prop needs only its entry, with `neutral` as its source.

### Light by the time of day

The light follows the camera. Its place along the day is s: -0.6 for the whole model (early morning), 0 home, 1 desk, 2 gym, 3 door. From the whole model to home, s runs from -0.6 to 0; after that, s is the camera's place minus 1 (section 6). The light blends linearly between keys.

| s | Moment | Sun azimuth, elevation | Sun colour, intensity | Sky and ground bounce, intensity | Background | Windows | Lamps | Gym lights | Porch |
|---|---|---|---|---|---|---|---|---|---|
| -0.6 | Whole model | 112, 36 | `#FFDDB0`, 2.5 | `#E2E4E6`, `#E2C9A8`, 2.4 | `#ECDCCB` | 0 | 0 | 0 | 0 |
| 0 | Home, morning | 104, 18 | `#FFD29A`, 3.0 | `#F0E0CB`, `#D9B28A`, 2.7 | `#EED6C2` | 0 | 0 | 0 | 0 |
| 1 | Desk, noon | 148, 58 | `#FFF6E8`, 2.6 | `#DCEAF5`, `#E6DCC9`, 2.6 | `#DCE6E9` | 0 | 0 | 0 | 0 |
| 2 | Gym, evening | 254, 22 | `#FF9348`, 4.6 | `#C4A3A8`, `#9A6A4E`, 1.6 | `#E2A487` | 0.35 | 1 | 1 | 0 |
| 2.55 | Dusk, on the way to the door | 280, 2 | `#C9677A`, 0.35 | `#4B4C86`, `#3C3245`, 1.5 | `#5D4A6E` | 0.75 | 1 | 0.6 | 0.6 |
| 3 | Door, night (the moon) | 330, 30 | `#9FB4FF`, 0.9 | `#2E3E6C`, `#0F1420`, 0.95 | `#101829` | 1 | 1 | 0 | 1 |

- Sky and ground bounce are one hemisphere light. Its intensities run near 2 to 3 because three.js divides hemisphere light by pi.
- **Point lights:** the porch `#FFC27A` (range 4.2 m, decay 2, intensity porch x 0.85); the hall `#FFC98A` (6 m, decay 2, porch x 2.6); two gym lights `#E6EEFF` at (8.4, 6.4, -10) and (8.4, 6.4, 1) (24 m, decay 1.4, gym x 9). The gym lights are on only in tiers with lamps.
- **Shadows:** one sun with soft shadows (PCF soft, bias -0.0004, normal bias 0.035). Its shadow camera is a square around the camera's target, sized per place: whole model 40 m, home 10, desk 9, gym 24, door 8, blended along a move.
- While an exploded part is apart, the sun and the sky dim by up to 45% (section 9).

### Tilt-shift

A depth-of-field pass blurs the top and the bottom of the frame. That blur is what makes a photo of a model look small. It runs only on High and Mid.

| Place | Whole model | Home | Desk | Gym | Door |
|---|---|---|---|---|---|
| Blur strength | 1.0 | 0.8 | 0.7 | 0.2 | 0.55 |

- The strength blends with smootherstep along a move, plus 0.35 x sin(pi x the move's progress), so there's a little more blur over the model, which looks smaller then.
- **The pass:** the scene renders into a half-float target with 4x MSAA. One full-screen pass then blurs each pixel by its distance from a band of focus. The blur radius is 6.5 CSS px x strength x smoothstep(0.12, 0.42, distance from the focus line, as a share of the screen's height). The focus line follows the camera's principal point. It takes 13 samples: the pixel and two rings of six. Pixels with almost no blur are left alone. Tone mapping and the colour space run in the same pass.
- The gym stays nearly sharp (0.2), so the court and the ball read.

### Triangles per place

Measured per frame in Chrome on a Mac on 2026-12-12. The counts include the shadow pass and the blur pass. The merged static model (7,675 triangles in four buffers) is drawn whole at every place; prop meshes and the figure are culled when off screen.

| Place | High (1440x900) | Mid (390x844 phone) | Low (1440x900) |
|---|---|---|---|
| Home | 18,130 triangles, 49 draw calls | 18,130, 49 | 8,996, 23 |
| Desk | 17,256, 47 | 17,256, 47 | 8,978, 27 |
| Gym | 18,370, 57 | 17,374, 44 | 9,200, 31 |
| Door | 17,701, 40 | 17,701, 40 | 8,983, 22 |

- **Budget (proposed):** no place goes over these numbers until the Phase 3 spike sets the real budget (13.11).
- An open exploded view adds 368 to 1,596 triangles and 12 to 47 draw calls at the desk (section 9).

## 6. Camera and motion

### Scroll and snap

- Scrolling is native and never hijacked. `html { scroll-snap-type: y mandatory }`. No script reads wheel or touch input.
- The page top is one snap point, a 1 px `.snap-top` marker. That's the whole-model view, with the intro above the stage. The intro is shorter than a screen, so there's no free scrolling above the world.
- Each place is an `article` at least one screen tall (`min-height: 100svh`) with `scroll-snap-align: start`. Neighbouring places are one screen of scroll apart.
- **Free snap areas:** everything after the door is wrapped in one tall snap area (`.after`: snap start, `padding-top: var(--bar-h)`). It's taller than the screen, so the browser lets the page rest anywhere inside it. The footer snaps at its end. `#facts` has `scroll-margin-top: var(--bar-h)`.
- A place grows past one screen only when its words or an open card need the room (the gym at 360x640 is 731 px). The camera holds still while you read the extra part, then moves over the place's last screen.
- Less than 1 px from a snap point (0.99 px) counts as on it. That's only a rounding guard.
- The stage is `position: sticky; top: 0; height: 100svh`, under the sticky bar. The places lie over it (`margin-top: -100svh`) with `pointer-events: none`. Only their panels take pointers, so a tap on the model reaches the pins.

### The camera's place

- u is the camera's place along the day: 0 the whole model, 1 home, 2 desk, 3 gym, 4 door. The scroll maps onto u linearly, with no ease. From the page top to home's top, u runs from 0 to 1: the crane down into home.
- The camera never jumps to the scroll's u. It chases it on a spring (or, from the gym to the door, on its own clock). The browser's snap eases the scroll; the camera takes its own time.

### Framing

Each place is fitted to the screen, so phones and desktops each get a composed shot.
- A stop has a target, a bearing (the compass direction from the target to the camera), an elevation, a lens (degrees across the short side), and key points that must be in frame. Tall screens (narrower than high) may have their own elevation (`elevP`), lens (`fovP`) and key points (`keysP`). The gym uses them on a phone held sideways too (`sidewaysP`), so it frames his half of the court there: the libero stands 51 to 66 px tall from 640x360 to 915x412.
- The camera backs off from the target until every key point fits the free frame, centres the keys' box in it, and fits again (three passes). On wide screens it then multiplies the distance by `padWide`. A shift of the principal point centres the place in the free frame without turning the camera.
- **The free frame.** On wide screens it's right of the words: x from 436 px to the width minus 32, y from the bar plus 28 to the height minus 28. On a phone held sideways (wider than high, at most 500 px high) it's right of the words too: x from 328 px to the width minus 12, y from the bar plus 10 (the desk: plus its row of tabs; the gym: plus the scoreboard and 8) to the height minus 10 (`src/world/frame.ts`). On phones it's above the words: x from 14 to the width minus 14, y from the bar plus 14 (the gym: the bar plus the scoreboard plus 18) down to the top of the words minus 12. The model keeps at least 200 px of height (the gym 170).
- The words are measured with no card open, so opening a card never moves the model.
- The whole model is framed in the part of the stage that shows under the intro before any scrolling.

```js
const GYM = { x0: -0.6, x1: 17.4, z0: -17.5, z1: 10, cx: 8.4, net: -4.5, nb: 4.5, fb: -13.5, H: 7.6 };
const DOOR = { x: -25.8, z: -4.6 };
// bearing: compass direction from the target to the camera (0 north = -z, 90 east = +x)
const STOPS = [
  { target: V3(-6.5, 0, -3.2), bearing: 204, elev: 52, fov: 34, keys: [V3(-32.5, 0, -20), V3(19.6, 0, -20), V3(-32.5, 0, 13.6), V3(19.6, 0, 13.6), V3(-0.6, 7.6, -17.5), V3(17.4, 7.6, -17.5)], shadowR: 40, blur: 1.0 },
  { target: V3(-25.9, 1.1, 1.0), bearing: 202, elev: 23, fov: 40, keys: [V3(-29.1, 0.16, 0.3), V3(-22.8, 0.16, 0.3), V3(-29.1, 2.4, 0.15), V3(-22.8, 2.4, 0.15), V3(-28.6, 0.16, 1.75), V3(-22.75, 2.5, 2.4), V3(-23.0, 0.16, 2.2)], shadowR: 10, padWide: 1.3, blur: 0.8, elevP: 40 },
  { target: V3(-6.95, 1.05, -0.5), bearing: 168, elev: 30, fov: 40, keys: [V3(-8.35, 0.92, -1.0), V3(-5.85, 0.92, -1.0), V3(-8.35, 0.92, -0.15), V3(-5.85, 0.92, -0.1), V3(-7.05, 1.95, -0.85), V3(-7.1, 1.55, 0.45), V3(-8.2, 0.2, 0.6), V3(-5.9, 0.2, 0.6)], shadowR: 9, padWide: 1.22, blur: 0.7, elevP: 38 },
  { target: V3(GYM.cx, 0, -6.5), bearing: 180, elev: 43, elevP: 32, fovP: 20, fov: 28, keys: [V3(GYM.cx - 4.7, 0, GYM.fb - 0.4), V3(GYM.cx + 4.7, 0, GYM.fb - 0.4), V3(GYM.cx - 1.6, 5.85, GYM.z0), V3(GYM.cx - 5.6, 2.6, GYM.net), V3(GYM.cx + 5.6, 2.6, GYM.net), V3(GYM.cx + 0.35, 2.4, GYM.nb + 1.3), V3(GYM.cx - 4.6, 0, GYM.nb), V3(GYM.cx + 4.6, 0, GYM.nb)], keysP: [V3(GYM.cx - 4.6, 0, GYM.fb - 0.3), V3(GYM.cx + 4.6, 0, GYM.fb - 0.3), V3(GYM.cx - 3.4, 0, GYM.net), V3(GYM.cx + 3.4, 0, GYM.net), V3(GYM.cx, 1.9, -11.2)], shadowR: 24, blur: 0.2 },
  { target: V3(DOOR.x + 0.35, 1.4, DOOR.z - 0.2), bearing: 350, elev: 7, fov: 38, keys: [V3(DOOR.x - 0.85, 0.12, DOOR.z - 0.55), V3(DOOR.x + 1.65, 0.12, DOOR.z - 0.55), V3(DOOR.x - 0.85, 3.4, DOOR.z), V3(DOOR.x + 1.65, 3.4, DOOR.z)], shadowR: 8, padWide: 1.2, blur: 0.55 },
];
```

### The glide (every move except the gym and the door)

- A critically damped spring chases u. It starts on the first frame of scroll, never overshoots, and takes a new target smoothly if the scroll goes on. It steps exactly over each frame's time, so a slow frame never makes it jump. A new target behind its momentum stops it on that target instead of sailing past.
- It's softer far from its place (down to 0.4 of its stiffness) and firms up as it arrives. For the same time, that lowers the peak speed by 28% against a plain spring.
- **Times follow the flight's length,** measured per screen size: they're scaled from 1.25 s for the shortest flight between places to 1.85 s for the longest. The longest is gym to door, which runs on its own clock instead (below), so the spring moves between places arrive in 1.30 to 1.52 s. The crane from the whole model to home takes 1.5 s. "Arrived" means within 0.4% of the place, which is when the pins come on. The camera is fully at rest (within 0.1%, at almost no speed) about 0.2 to 0.3 s later.

Measured in the page, from the first scroll event, at 390 and 1288 px wide (one figure means both):

| Move, either way | Snap ends | Words readable | Pins on | At rest | Frames |
|---|---|---|---|---|---|
| Home and desk | 0.42 to 0.47 s | 0.74 s | 1.30 s | 1.50 s | 91 |
| Desk and gym | 0.42 to 0.47 s | 0.77 s / 0.85 s | 1.36 s / 1.52 s | 1.57 s / 1.75 s | 95 / 106 |
| Gym and door | 0.42 to 0.47 s | 1.35 to 1.37 s | 2.09 to 2.11 s | 2.22 to 2.24 s | 134 to 135 |

The fastest turn of the view, in degrees a second, from the board's own motion run at 60 frames a second (390x844 / 1440x900):

| Move | Forward | Back |
|---|---|---|
| Whole model and home | 18 / 48 | 31 / 75 |
| Home and desk | 46 / 60 | 55 / 66 |
| Desk and gym | 22 / 50 | 36 / 29 |
| Gym and door | 86 / 87 | 86 / 87 |

### Gym to door

- **Why it's different.** The gym's view faces north and looks down; the door's faces south. That's a turn of about 171 degrees, whatever path the camera takes. A spring is fastest early in a move, so it bunches the turn: the best a spring allows is about 141 degrees a second in 2.1 s.
- **Its own clock.** This one move runs on a minimum-jerk ease (a quintic curve) over 2.25 s from rest, the same both ways. If the scroll turns back part way, it re-plans from the camera's current speed and acceleration, over max(0.6, 2.25 x the square root of the distance left) seconds. If the new curve would pass its end, it's made a quarter longer, up to eight times. It never jumps, and it always ends on its place, never past it.
- **Built from the view.** The camera looks at a point that eases from the gym's target to the door's and rises 8 m in the middle. Its heading turns from north round through east to south at an even rate on that clock, with a short ease at each end (12% of the move). Its pitch blends between the two places'. Its distance blends between the two, plus 45% of the gym's distance in the middle. So it swings round the model's south-west side, over the house, and down to the door from the north, always facing the model, while the evening turns to night.
- **Through east, not west:** west is 190 degrees of heading and would need about 2.45 s to stay under 90 degrees a second. East is 170.
- **Measured:** a peak turn of 86 degrees a second (87 on desktop), both ways. Nothing comes within 1.5 m, on the sampled path (72 m long on phones, 133 m on desktop) and on the live camera, every frame.

### Path rules

- Leave a place by backing out along the camera's own line of sight, and arrive by pushing in along the next place's line of sight, so the view never swings round at either end.
- The point looked at eases from place to place and holds still at both ends.
- No flight crosses a surface, and nothing comes within 1.5 m of any geometry while the camera is low enough to meet it. Check 160 samples per flight and the live camera. The lowest point of any flight is its own end at the door (2.2 to 2.6 m).
- The view turns at 90 degrees a second at most.
- The camera's pose depends only on u, so a move back runs the same path in reverse. Check both ways.
- Each flight but the last is a cubic curve. `out` and `in` set how far it backs out and pushes in, in metres. `up1` and `up2` lift its handles, and `side1` nudges the first one sideways. `lead` starts the first handle part way along the straight line, for the crane from the whole model.

```js
const PATHS = [
  { lead: 0.3, in: 10, up2: 3 },                        // whole model to home
  { out: 7, in: 7, up1: 3, up2: 3 },                    // home to desk: out of the room, into the office over its low south wall
  { out: 7, in: 10, up1: 7, up2: 9, side1: [2, 0, 7] }, // desk to gym: up out of the office, south of the gym's corner, in behind the server
  { pull: 0.42 },                                       // gym to door: built from the view (above)
];
```

The board's last entry still lists `out`, `in`, `up1`, `up2`, `min1` and `side1`. They're unused; only `pull` counts.

### Mid-move pull-back

- The lens pulls back a little in the middle of every move, so you see more of the model: the focal length is multiplied by 1 - pull x sin(pi x the move's progress). `pull` is 0.18, and 0.42 from the gym to the door.
- The tilt-shift blur rises a little at the same time (section 5).

### Flings, jumps, deep links and the Map

- A fling rests where the browser's snap puts it, and the camera follows.
- **A move that skips a place stays high through it.** Within 0.6 of a skipped place, the camera eases up 3 m and back 6 m along that place's line of sight, eased in time with a 0.15 s time constant. Home to the gym and back stays at least 6.5 m from the desk's camera.
- **A cut with a dim** replaces the move when the camera is more than 1.2 places from its target and one of these is true: the move is a jump from the Map or a link (within 600 ms of it), or it's more than 2.2 places, or it takes in the gym-to-door flight (the desk and the door, either way). The dim is a black layer at 55% over the stage for 160 ms, with 180 ms fades. A jump to a neighbour glides as usual.
- **Deep links:** `/#home`, `/#desk`, `/#gym` and `/#door` use the browser's own jump and land on the place's snap point. The page opens with the camera already there, with no flight. Once the web fonts have changed the layout, the board lands the hash again before its first frame. A `hashchange` counts as a jump.
- **The Map** closes, sets the hash, and jumps with `scrollIntoView` (instant). It cuts with the dim unless the place is a neighbour (section 10).

### Reduced motion

With `prefers-reduced-motion: reduce`, read live so a change applies at once:
- the camera cuts from place to place (u goes to the nearest place, or the whole model above home's halfway point);
- the words show at once;
- an exploded view shows its end state at once, and its card's layer list starts open;
- the home nudge is off;
- a serve shows where the ball lands, with no flight;
- the CSS fades of pins, groups, stems, labels, posters, the dim and buttons are off.

### When nothing moves

- The frame loop runs only while the camera, a ball, a charge, the home nudge or an exploded part moves. It stops as soon as they're still, and when the world is scrolled away (an IntersectionObserver on the world, which reads the newest entry). Checked: 0 frames while idle at each place, after a play, and in About.
- Only one loop ever draws. Each loop has a generation number, and a loop that hasn't drawn for 500 ms counts as stopped, so a dropped loop restarts.
- A world that shows less than a pixel counts as scrolled away: the observer's view is a pixel smaller at the top and the bottom. Scrolled to About, the world's bottom edge touches the top of the screen, and an observer counts a touching edge as visible (Phase 4.2).

### The words

- A place's words fade in over the second half of the camera's move, so they arrive with their place, and fade out the same way as it leaves.
- Opacity is smoothstep((near - 0.45) / 0.4), where near is 1 - |u - the place|. From the gym to the door it's (near - 0.3) / 0.38, to match that move's even ease.
- They're fully readable 0.27 to 0.44 s after the snap ends, and 0.90 to 0.94 s after it from the gym to the door.
- With reduced motion, or without WebGL, they simply show. They're plain HTML in each place and scroll with the page.

## 7. Overlays and interaction

- **One group per place, inside the stage.** Pins, stems, dots, the copy button, the scoreboard, the court button and the scene labels all sit inside the sticky stage. They scroll away with it, so nothing can float over About.
- **They come alive at rest.** A group shows only while the camera rests on its place: the camera within 0.4% of it, with the scroll there too. Then it fades in over 200 ms. It fades out as soon as the camera leaves, and its pins keep following the model while they fade. A group that isn't showing is `inert`, even mid-fade. A pin works only while the camera rests on its place.
- **Anchors come from the model.** Each overlay's anchor is a marker: an empty object on the prop's own surface, a child of the prop's mesh. Every frame it's projected through the camera as it was drawn.
  - Dots: the shelf's middle badge; the back of the laptop's lid, which the camera sees; the gaming monitor's screen; the MacBook's screen; each phone's screen; the Zebra's screen; the letterbox's plate; the envelope's top.
  - Anchors without a dot: the monitor's top edge (the tabs); the scoreboard housing on wide screens, and the banner's top on phones (the scoreboard); the letterbox's bottom edge (the copy button).
- **Ray check.** A ray from the camera through each dot must hit that pin's own object first. It passes at every place at 390x844 and 1288x760. Keep it as a test.
- **Lay out once, then follow.** Each place's layout (every overlay's offset from its anchor, with overlaps solved) is worked out once per place and screen size, from the camera at rest. Every frame after that, each overlay sits at its anchor's live position plus its offset, on whole pixels. Dots stay within 0.05 px of their anchors and labels within 0.5 px, even while the home nudge moves the camera.
- **Label offsets,** in px from the anchor, phones then wide: shelf (0, -74), (0, -70); laptop (92, 70), (120, 60); gaming (0, -84), (0, -76); MacBook (-96, 118), (-150, 96); Photo Shark (26, 112), (120, 70); Yard Manager (18, 166), (150, 124); Zebra (-8, -96), (-120, -40); envelope (86, 70), (110, 60).
  - The letterbox plate sits flush, 4 px above its dot. The tabs sit in a row on the monitor's top edge, 4 px apart. The copy button hangs 10 px under the letterbox.
  - A label that would overlap another moves above or below it, 8 px clear, and stays inside the free frame.
- **Stems:** an SVG line, 1.5 px, from the label's edge that faces its part to the anchor, ending in a dot (radius 4.5 px with a 2 px stroke; the plate's is 4 px).
- **Empty taps do nothing.** A tap or a click that misses every pin moves neither the page nor the focus. Checked on a 3x3 grid at each place: 34 clicks at 1288x760 and 36 taps at 390x844, with 0 moves of either.
- **Focus scrolls only for keyboard focus.** No handler scrolls the page when something gets focus. Every focus that code sets uses `preventScroll`. A mouse press on the court doesn't move the focus. Only the browser's own scroll for Tab remains.
- **Targets are at least 44 px.** Pins are 32 px tall with an invisible hit area 6 px above and below and 4 px to each side, so 44 px. Tab pins are 34 px (46), and the plate 40 px (52). The door's links are 44 px rows. Checked at 360 px: no visible target under 44 px.
- **Cards never trap scrolling.** Panels and cards have no `max-height`, no overflow scrolling and no `overscroll-behavior`. A card grows downwards, and the page grows with it. A drag or a wheel over anything moves the page: checked over the model, the words, the court, the letterbox and two open cards, 264 to 538 px each time.
- **Keyboard:** Tab follows the screen (Hossein, 2026-12-14). It goes through the bar, then the resting place's pins, then its words, then the document: the places that aren't resting are out of the Tab order, their pins `inert` and their words' links and buttons at `tabindex=-1` (`src/world/tab-order.ts`), so a screen reader still reads them. At the top no place rests, so Tab goes from the Lite switch to the document. While a place rests, the intro above it is off screen and out of the Tab order too, Lite switch and all, and so is the bar once it's too tall to stick; so after Page Down, Tab goes through the bar to the place's pins. Page Down goes to the next place, and the intro says so where there's likely a keyboard and the world runs: "Keyboard: Page Down moves to the next place." The arrow keys and Space move between places too, and the up keys go back. Each place's group of pins is a `group` named by its heading. After a jump from the Map or the Quick menu, the focus goes to the place's first pin once the camera rests there (its heading where it has none, as the gym's stills), or to its section without the world; a key or a press before then keeps the focus where it is (`src/lib/jump.ts`). A Quick-menu jump from another page opens the home page at the place with the focus at the top, as on any new page. Enter opens a card and focuses it; Escape closes it and returns the focus to its pin. In the gym the left and right arrows aim and Space serves (section 10).

## 8. The character

Board C's own figure, as it is in v3, with the corrected poses. Hossein kept it on 2026-12-12 and took none of the four lineup options.

- **Built in code,** on a joint tree: hips, spine, head, two shoulders, two elbows, two hip joints and two knees. About 20 low-poly parts: six-sided limbs and torso, and a faceted head. A pose is a list of joint angles, and poses blend. After each pose the feet go back on the floor: the hips drop until the lowest shoe touches it.
- **No face, ever.** The head is a plain faceted ball (an icosahedron, detail 1) in skin colour, a little big, like a painted tabletop figure. The hair is a cap over the top and the back that leaves the forehead bare. The pose and the place carry him.

**Proportions,** in metres in the model:

| Part | Shape and size | Joint |
|---|---|---|
| Hips | Box 0.33 x 0.2 x 0.21 | 0.93 above the figure's origin |
| Torso | Six-sided, radius 0.17 at the waist to 0.205 at the shoulders, 0.52 tall, scaled to 0.64 in depth | Spine 0.07 above the hips |
| Neck | Six-sided, radius 0.06, 0.09 tall | 0.5 up the spine |
| Head | Icosahedron, radius 0.152, 1.07 times as tall, its centre 0.15 above its joint | 0.575 up the spine |
| Hair | A sphere cap, radius 0.162, from the top down to 85 degrees (nearly a half sphere), tipped back 0.46 rad | Centre 0.17 above the head joint |
| Upper arm | A ball of 0.075 at the shoulder; six-sided, 0.056 to 0.06, 0.3 long | Shoulders 0.24 either side, 0.45 up the spine |
| Forearm | Six-sided, 0.044 to 0.052, 0.27 long; the hand a ball of 0.056 | Elbow 0.3 below the shoulder |
| Thigh | Six-sided, 0.066 to 0.082, 0.44 long | Hip joints 0.095 either side, 0.02 down |
| Shin | Six-sided, 0.05 to 0.064, 0.42 long; knee pad (kit only) 0.075, 0.13 long | Knee 0.44 below the hip |
| Shoe | Box 0.12 x 0.07 x 0.27, 0.05 forward | 0.44 below the knee |

Standing, the figure is about 1.91 m tall in the model, and the teammates are the same. The fact base doesn't give his height, so this is a modelling choice, not a fact.

**Colours:** hair `#2A201B` and skin `#C48B67`, kept on 2026-12-12.

| Outfit | Where | Top and sleeves | Forearms | Thighs | Shins | Shoes | Knee pads |
|---|---|---|---|---|---|---|---|
| day | Home, desk, door | Orange `#E9661F`, long sleeves | Orange | Trousers `#2C3446` | Trousers | Cream `#F3E8D2` | None |
| kit | The gym (the libero's jersey) | Orange `#E9661F` | Skin | Navy `#22305A` shorts | Skin | White `#F5F2EB` | `#C9CDD3` |
| team | The three teammates | Navy `#22305A` | `#B78462` | Navy | `#B78462` | White | None |

- Only he wears orange, in every place, so the eye finds him at once. In the gym it's the libero's jersey, which contrasts with his teammates' navy, as the rules require.
- The teammates have their own skin `#B78462` and hair `#3A2C22`, no faces and no numbers. They hold `ready` blended 45% towards `stand`, posed once and merged into the static model.

**Poses,** in degrees, [x, y, z] per joint, applied in XYZ order. A positive x tips the spine and the head (which point up) forward, and swings a hanging limb back. The seated poses (sofa, desk) keep the hips at 0.93; the others are put on the floor.

```js
const POSES = {
  stand: { spine: [0, 0, 0], head: [0, 0, 0], shL: [0, 0, -6], shR: [0, 0, 6], elL: [-8, 0, 0], elR: [-8, 0, 0], hpL: [0, 0, -3], hpR: [0, 0, 3], knL: [0, 0, 0], knR: [0, 0, 0] },
  sofa: { spine: [10, 0, 0], head: [16, 0, 0], shL: [-28, 0, -8], shR: [-28, 0, 8], elL: [-62, 0, 0], elR: [-62, 0, 0], hpL: [-88, 0, -6], hpR: [-88, 0, 6], knL: [84, 0, 0], knR: [84, 0, 0] },
  desk: { spine: [-8, 0, 0], head: [8, 0, 0], shL: [-46, 0, -10], shR: [-46, 0, 10], elL: [-52, 0, 0], elR: [-52, 0, 0], hpL: [-88, 0, -5], hpR: [-88, 0, 5], knL: [80, 0, 0], knR: [80, 0, 0] },
  // The libero leans forward with his head up and his hands low, in front of his knees.
  ready: { spine: [30, 0, 0], head: [-22, 0, 0], shL: [-60, 0, -12], shR: [-60, 0, 12], elL: [-28, 0, 0], elR: [-28, 0, 0], hpL: [-52, 0, -14], hpR: [-52, 0, 14], knL: [70, 0, 0], knR: [70, 0, 0] },
  // The dig: arms straight and together, about 44 degrees below level (char-lineup's angles).
  dig: { spine: [34, 0, 0], head: [-26, 0, 0], shL: [-80, 0, 24], shR: [-80, 0, -24], elL: [-2, 0, 0], elR: [-2, 0, 0], hpL: [-74, 0, -16], hpR: [-74, 0, 16], knL: [92, 0, 0], knR: [92, 0, 0] },
  // A ball out of reach: a lunge with the arms stretched out after it.
  reach: { spine: [40, 0, 0], head: [-30, 0, 0], shL: [-100, 0, -10], shR: [-100, 0, 10], elL: [-4, 0, 0], elR: [-4, 0, 0], hpL: [-40, 0, -30], hpR: [-10, 0, 26], knL: [70, 0, 0], knR: [16, 0, 0] },
  door: { spine: [0, 0, 0], head: [6, 0, 0], shL: [-2, 0, -6], shR: [-62, 6, 4], elL: [-10, 0, 0], elR: [-24, 0, 0], hpL: [0, 0, -3], hpR: [0, 0, 3], knL: [2, 0, 0], knR: [2, 0, 0] },
};
```

- **Where each pose is used:** `sofa` at home, at the laptop; `desk` at the chair, hands on the MacBook; `ready` in the gym, blending into `dig` or `reach` over the last 45% of his run to the ball; `door` in the doorway, the right arm out with the envelope. The board's `SPOTS` holds his spot and heading in each place.
- **The lean was checked from the side:** in ready, dig and reach he leans forward, with his head up and his hands low in front.
- **In the play** (board values; Phase 3 sets the real ones): he reads the ball after 0.32 s, runs at 4.2 m/s, reaches 0.95 m, and meets the ball at 0.78 m on its way down.

**The size rule.** The libero is at least 45 px tall on a 390 px wide phone, measured over his whole silhouette (every vertex). Measured: 67 px at 390x844, 47 px at 360x640, 50 px at 1440x900. On wide screens shorter than about 850 px the whole court still fits, so he's smaller: 37 px at 1024x768 and 42 px at 1280x800 (Phase 5). That's kept: a CSS pixel is physically larger there than on a phone, and the phones' half-court framing would triple him (99 to 156 px), out of step with 1440x900.

How the phone gym framing gets there:
- On a tall screen the gym frames his half of the court, from the net to the far baseline, with its own key points: the far baseline's corners (x 8.4 plus or minus 4.6, z -13.8), the net at x 8.4 plus or minus 3.4, and his head (8.4, 1.9, -11.2).
- It's lower, at 32 degrees against 43 on desktops, and on a longer lens, 20 degrees against 28.
- By the net the sidelines fall about 1 m outside the frame. The far baseline and both far corners stay in, so every spot you'd serve at can be tapped. Your serve comes in from below the frame.
- The scoreboard moves to a strip above the court.
- The centre column of hanging lights is gone, so nothing hangs between the server and him.
- The forward lean makes him shorter on screen: from the high camera behind the server, his torso points almost at the lens. That's why the desktop figure is 50 px.

## 9. Exploded views

**The principle.** Each desk part comes apart its own way, into a small scene that shows how its app works. A scene is built only from that app's layers in the content (their names, details, the marked layer and the callout). It tells one true story, and its labels are only the layer names.

**Shared rules:**
- **Opening:** choosing a desk pin opens the card in the words and starts the scene. The part lifts off the desk (in 0.38 to 0.42 s, on a small arc) and lands on a small plinth that floats in front of the desk camera, tilted 60 degrees towards it, so it's seen almost from above, like a game on a table. The plinth unfolds only after the part has landed.
- **Placement:** the scene stands at 0.42 of the camera's distance to its target (kept between 1.1 and 2.4 m) and is scaled to fill 97% of its area. The area is the free frame less 30 px above and below for labels (34 px on wide screens, which also give up the left 22% of the frame).
- **The room dims** behind it, by up to 45%, while the part is apart. The desk's pins hide.
- **Time:** it plays once, in 2.4 to 2.55 s, then rests in its final arrangement with the loop stopped (checked: 0 frames in the 1.5 s after each ends). Keep every view at about 2.5 s or less.
- **Closing** shrinks it away over 0.3 s. Close, Escape or arriving at another place closes it. The desk's pins are hidden while a part is apart, so another part can be chosen only after closing.
- **Reduced motion:** the end state at once, with every label shown.
- **Without WebGL:** no scene; the card's layer list starts open.
- **Look:** flat paint lit from above (the top is the paint, the sides 70 to 90% of it, the bottom 55%), some parts outlined in ink `#1B2333`, no textures. The plinth's top is `#D7CFBF`, its front `#2A3348` and its other sides `#1C2436`.
- **Labels:** HTML scene labels (section 10). Each appears at its moment in the story and follows its part live, within 0.5 px while playing. The marked layer's label is inverted. A layer that's off in the story is dashed and grey.
- **Words:** only layer names, plus "CLAUDE.md" on Yard Manager's sheet (OK'd by Hossein on 2026-12-12). No values, version numbers, field names or language names. No robot, sparkle or AI icon.
- **The card is the text alternative:** its caption describes the whole drawing.

| View (pin) | Triangles | Desk frame with it open | Plays |
|---|---|---|---|
| Inventory Genius (the Zebra) | 588 | 17,652 triangles, 62 draw calls | 2.45 s |
| Photo Shark | 588 | 17,624, 59 | 2.5 s |
| Multiplier Analysis | 792 | 17,964, 66 | 2.4 s |
| Yard Manager | 1,420 | 18,388, 75 | 2.5 s |
| Pricer | 1,344 | 18,504, 94 | 2.5 s |
| Parts Creator | 996 | 18,144, 85 | 2.5 s |
| How I work (the MacBook) | 1,776 | 18,852, 66 | 2.55 s |

The desk at rest is 17,256 triangles and 47 draw calls, the same at 390x844 and 1440x900.

**Inventory Genius.** The handheld lands with its scan window towards a path, and the path unfolds from it, part by part. A red laser fires from the window and becomes a red token. The token walks Scanning, Workflows and App state, then the Network layer plate, which has three gates with no labels (the connectivity check, the health probe and the retries). The retries gate flashes red and turns it back twice, and the second wait is longer. Then it gets through to Sign-in and the backend. A three-bar signal mark flickers over the plate while the token is there.

**Photo Shark.** The phone lies on the plinth, and its screen (Camera and albums) comes forward. Four photo cards drop from it over the Local database, which flashes as each one passes, into the Sync queue's slots. The app's own layers go dark (the screen, App state, Background isolate and Upload pipeline), and their labels turn dashed and grey. The database and the queue stay lit. The app comes back, the signal lights up, and only then does the isolate take the cards from the queue. The Upload pipeline's crate packs them and closes, and a parcel hops to the Odoo server. The isolate never works while the app is dark.

**Multiplier Analysis.** The tab's window pulls out of the monitor and lies down at the front, empty. Behind it the Integration layer bar grows. Five unnamed services, each a different shape (a box, a cylinder, a hexagon, a triangle, a faceted ball), plug into the bar one after another, and the bar pulses as each connects. One stream of rows runs from the bar into the grid, filling it. Then the Compatibility and Live availability columns tint, the Part-number search flashes, and one write goes to the Odoo writes block.

**Yard Manager.** A small yard of gravel, a road and a fence. The phone lands among the Screens, and a car rolls in along the road: it stops under the Scanner arch for one scan beam, then a three-beam multi-step flow; it stops at the Survey forms stand, where a form fills in and a draft card lifts off to ride on its roof; it goes on under the Services and sign-in gate, whose two token lamps blink in three steps, to the Backend API block, which stands apart. Behind the yard, the Screens (a phone and a tablet side by side) show the same step, with a marked row that follows the car, and halfway through both mirror from left-to-right to right-to-left. Under them the Repositories block (the marked layer) is part of the base and never moves. The Providers are three thin connectors, and a small pulse runs down each when the step changes. Beside the Repositories a long sheet unrolls: the "CLAUDE.md".

**Pricer.** The tab drops off the monitor and becomes the first of seven Lifecycle tabs: stations along a flat conveyor, each with a tab-shaped flag in its stage's colour. A product card rides from stage to stage, and the State block (one bar with a cell per stage) lights the card's cell. Infinite scroll (the marked layer): the list keeps moving; two responses come back, and the newer one (crisp white with a teal band) lands first, while the older one (grey and worn, with a bent corner) arrives late, bounces and is dropped off the side. Optimistic updates: one row's rating pips fill at once. Bulk pricing: two levers move, with no values (one has a part-of-a-whole disc for a percentage, the other a coin stack for a fixed amount), and the rows' price chips flash. Everything sits in a tray with a raised rim: the module inside Odoo.

**Parts Creator.** The tab comes apart into two frames: the Odoo host page lies back, and the Flutter Web app slides forward and leans up, the largest thing in the scene. Dynamic forms (the marked layer): a definition sheet slides in from the backend's side, and five fields lift off it one by one and snap into the form. Then the part type changes (the header's part shape flips from a door to a wheel), and the fields re-form. Around it, simpler: a small printer prints a label strip next to a PDF page; a node is dragged from one branch of the Parts tree to the other; the Streaming resolver brings items in two batches of three, each with its own progress bar; the 3D viewer bridge is a small framed window with a turning model, joined to the app by a line that a message runs along, there and back.

**Built in Phase 4.3** (`src/world/scenes/`, one file per view, and `src/world/desk.ts`): the seven scenes are ported from board v3 and load as their own chunk the first time the camera rests at the desk. Each label points at a layer id and takes its name from the content (Yard Manager's "CLAUDE.md" is in the content too, as one of the view's words), so the scenes hold no copy. Measured at 390x844, the desk with each view open draws exactly the board's numbers (the table above). One change from the board: when Parts Creator's part type changes, the board worked out the old and the new field slots into the same shared vector, so the fields jumped; here they move from one set of slots to the other, as the description says.

**How I work.** The MacBook lifts off the desk, and its lid opens out flat, so the open laptop is the ground of a small rail yard. The Project template stamps a three-tier frame on the screen, then moves off and rests on the base. The CLAUDE.md guides (the marked layer) lay the track piece by piece round the frame. A cart labelled Claude Code runs the loop and drops a piece into each tier, never leaving the rails. At Code review it stops at a gate: the gate's lamp turns from amber to green, and the barrier lifts. The track forks onto the Releases branch, where the last piece is merged onto the stack at its end.

## 10. Component inventory

### Skim bar
- Sticky at the top (z-index 30, over the stage): `--paper`, a 1.5 px `--edge` bottom border and `0 3px 0` thickness. Its content comes from `site.ts`.
- **Phones:** three rows. First, the mark (30 px), the name and, under it, the role (cut with an ellipsis if it's too long). Second, "Padova, Italy · Remote preferred" and the availability, "Open to new roles", with an 8 px green dot ringed in `--edge`. Third, the actions: Email (the accent button, labelled "Email"), Copy, CV (PDF) and Map, 6 px apart. Measured: 117 px tall at 390x844.
- **Wide:** one row, `id | headline | meta | actions`, at most 1440 px wide, padding 10px 24px 12px. The full LinkedIn headline replaces the role, and the meta stacks. The Email button reads "Email" here too: the address shows at the door and on the CV, and in the bar it would crowd a laptop's width (Hossein, 2026-12-14; this spec first had the address). The mark is 34 px. Measured: 76 px tall at 1440x900.
- **A phone held sideways** (Phase 5): one row, `id | meta | actions`, with the role under the name and the meta stacked. Under 760 px wide the availability takes the role's line under the name, and the location waits for the intro and About. Measured: 60 to 64 px tall from 640x360 to 915x412.
- **Too tall to stick** (Phase 5, Hossein's call): past a fifth of the screen's height, as with a large text size or at 320x568 (136 px), the bar scrolls away with the page (`.bar-loose`, `src/lib/bar.ts`), and `--bar-h` and the world's frames count it as 0. Checked at text sizes of 16 to 32 px on 320x568, 360x640 and 390x844, against the layout viewport's width: no page scrolls sideways. For that the document's text may break inside a long word, its buttons and the CV's may wrap, and a pin wraps once it's wider than the screen.
- The mark and the name link to the intro. The name underlines on hover (2 px) and thickens when pressed (3 px), as the links do. The Map button has `aria-haspopup="dialog"` and `aria-controls="map"`, and its accessible name, "Map: Open the map", starts with its visible text.

### Buttons
- `.btn`: at least 44 px tall, padding 0 14px, 700 15 px text, a `--paper` fill, a 1.5 px `--edge` border, a 6 px radius and `0 3px 0` thickness. Hover fills `--paper-2`; a press sinks it 2 px, and `aria-pressed="true"` keeps it sunk.
- **Accent** (Email only): `--accent` fill, `--on-accent` text; hover mixes in 12% white.
- **Quiet** (Close): no thickness, a `--hair` border, and it doesn't sink.
- No button has an icon. The envelope this spec first put on Email was left out (Hossein, 2026-12-14).

### Copy buttons
- Two: one in the bar, and the copy chip under the letterbox at the door. The visible label is "Copy", and the accessible name "Copy email address" (`site.ts`).
- A press writes the address to the clipboard. The label becomes "Copied" or "Copy failed" for 2.2 s, and a polite live region says the same.

### Intro
- The name (h1), the lede (the intro line), the now line and the tour line, all from content.
- **Phones:** one column, padding 28px 16px 20px, 10 px gaps. **Wide:** two columns (1.1fr and 1fr, a 48 px gap), with the name spanning three rows on the left and the rest aligned to the bottom; padding 56px 24px 36px.
- **The now line:** "It's {day}, {time} in Padova." in bold, then the line for that slot of his week (`world.ts`), worked out in Europe/Rome with `Intl.DateTimeFormat`. Without JavaScript, his week shows as plain text in About. Built in Phase 4.4 as a small inline script right after the line's element (`src/lib/now-line.ts`), so the line is there before the first paint and never shifts the page; it moves on with the clock every 30 s and puts the place on `<html>` as `data-usually` for the map. The weekday is read in English only to index the content's own day names.

### Stage
- Sticky, 100svh tall, overflow hidden, `#E9D8C8` before the first frame. It holds the canvas (`touch-action: pan-y`), the poster layer, the stems (one SVG), the overlay groups, the scene labels and the dim.

### Place panel (the words)
- One `article` per place, labelled by its heading. On phones a frame spacer above the panel (`--frame-h`, measured) keeps the model's room. Wide screens hide the spacer and pad the place by the bar plus 24 px.
- **The panel:** `--paper`, a 1.5 px edge, a 12 px radius, `0 4px 0` thickness, padding 14px 16px 16px. On phones it sits 12 px from the sides and the bottom. On wide screens it's 380 px wide, 24 px from the left; on a phone held sideways, 300 px wide, 12 px from the left, under the bar plus 10 px.
- The heading (Tilt Warp, YROT per place) and the time label share a baseline. Then the paragraphs, then the hint, which shows only in the world, and only once the model or its stills are drawn (it keeps its space until then, so nothing moves).
- **The gym on phones (Phase 5):** a dig's hard problem or an ace's lesson takes the words' place, as a card does at home, so it opens where the eyes are; the heading and the outcome line stay, and the next serve brings the words back. Held sideways, it opens at the top of the words' column (181 px of it on screen at 640x360 and 844x390).
- Each place also has a visually hidden description of its scene for screen readers (`world.ts`).
- The door's LinkedIn and GitHub links are 44 px rows.

### Pins and stems
- A pin is the button (or the link): a label flag stuck into the model. Its stem and dot mark the part (section 7).
- **Pin:** at least 32 px tall (44 px with its hit area), padding 0 11px, 700 13 px, `--paper`, a 1.5 px edge, a pill radius and `0 2px 0` thickness. Hover fills `--paper-2`, and a press sinks it 2 px. An open pin (`aria-expanded="true"`) is inverted.
- **Focus on the stage (Phase 5):** pins, tabs, the plate and the copy chip take a fixed two-colour ring, ink inside a cream halo, since the model's light changes from day to night while the theme doesn't (WCAG technique C40). The court keeps its dashed cream ring.
- **Tab pin** (the monitor's three tabs): 34 px, padding 0 9px, 12 px text, radius 8px 8px 0 0, no bottom border and no thickness, so it reads as a browser tab.
- **Plate** (the letterbox's email): a `mailto:` link with a `--plate` fill, `--plate-ink` text, a `#6B5420` border and `0 3px 0` thickness in the same brown, a 4 px radius, 40 px tall, 700 15 px. Its accessible name is "Email: contact@hosseinhp.com".
- The envelope is a link to the CV. The desk pins name the device and the app in their accessible names ("Android phone: Photo Shark").
- **Built in Phase 4.4:** the plate, its copy chip (a `.chip` hangs 10 px under its anchor, with no stem) and the envelope, on markers at the board's coordinates. The plate's colours are fixed, like the pins'. The static drawing's plates on the case studies are scoped to their list (`.plates > .plate`), so the two never share styles.

### Home cards
- Three cards: "What I'm learning" (two paragraphs, the courses with their Verify links, and the note); "My own projects" (one line, and two project boxes with links to their case studies); "Games" (one line). From `world.ts` and `profile.ts`.
- A card replaces the place's words in the same panel. The words come back when it closes.
- **Top:** the heading (Tilt Warp, 24 px) and a quiet Close button, at least 44 px, whose accessible name is "Close: {heading}".
- Opening focuses the card, with no scroll. Close, Escape or the same pin closes it and returns the focus to the pin. Another pin swaps it. Arriving at another place closes it.
- **The home nudge:** the camera eases towards the chosen prop. The view moves 35% of the way to its marker and dollies 12% closer, easing at a rate of 6 a second. It's off with reduced motion.
- Course rows have a hairline on top. Project boxes have a 1.5 px `--hair` border and a 6 px radius.
- **Built in Phase 4.2** (`src/world/pins.ts`, `src/world/home.ts`): the cards sit in the home panel after its words, with h4 headings under the place's h3. The words are measured with no card open, and the scroll is measured again when a card changes the place's height.

### Exploded-view card
- One card at the desk, filled from content for the chosen part:
  - the heading (the app, or "How I work") and Close;
  - the kicker with "role · period", or a lede;
  - the metric: a Tilt Warp number with its label;
  - the callout: bold, on `--paper-2`, with a 6 px radius;
  - "How it's built": a `details` listing the layers (name and detail, a hairline between rows, the marked layer's name as an ink chip);
  - the caption (14 px, `--ink-2`), which is the drawing's text alternative;
  - the link ("Read the case study" or "See the project").
- "How it's built" starts open with reduced motion or without WebGL.

### Scene labels
- HTML, hidden from screen readers (the card says the same): 700 13 px, `#1B2333` on `#FBFAF6`, a 1.5 px border, a 4 px radius, padding 4px 7px, no wrapping. The marked layer's label is inverted. A label that's off in the story is `#4A5366` on `#E5E9E3` with a dashed border. They fade in over 180 ms.
- They're laid out once per scene from its end state (above, below, left or right of their part, 9 px away, overlaps pushed 4 px clear), then move with their part every frame.

### Scoreboard
- An HTML group labelled "Scoreboard", in three columns. Left: "10,000+ images in low-connectivity environments · Photo Shark". Middle: two cells, "Your aces" and "My digs", with Tilt Warp digits. Right: "−40% cataloging time · Parts Creator" and "~1K monthly active users · Crypto Alerts & Alarms". Each result names its project (Phase 5), and the dot stays at the end of the label's line. A result line spans the bottom: it repeats the outcome, and is hidden from screen readers because the words already speak it. It keeps its height before the first serve. The numbers come from content.
- Its colours are fixed (section 2): padding 6 px, 6 px gaps, a 1.5 px edge, an 8 px radius, `0 3px 0` thickness. The side panels are at most 130 px wide, so on wide screens the board covers no more of the banner than before the project names; there a name moves to the next line whole. On phones names wrap like any word, which keeps the board at 129 px tall from 360 to 390 px wide (103 px before the names), with the libero still 45 to 46 px. A result after a serve then shows 114 px at 360x640 (140 before), and 134 px at 320x568, where the bar scrolls away (38 px before).
- **Wide:** it hangs on the far wall, starting at the housing's left edge, centred on the housing's height. **Phones:** centred in a strip above the court, `calc(100vw - 16px)` wide and at most 420 px, at least 6 px under the bar, with the smaller type from section 3. **Held sideways:** only the two score cells and the result line, centred over the court right of the words; the three results are in the document.

### Court button and the play
- One transparent button over the floor you can aim at (the hall's floor 0.6 m in from the walls, up to the near baseline), clipped to the free frame. It exists only in the gym's group. Its accessible name is "Serve the ball at me", and it's described by the hint and the keyboard line. `touch-action: pan-y` lets a vertical drag still scroll the page.
- **The board's controls** (Phase 3 decides the real one, per WORLD.md): press to aim and start powering up, move to re-aim, release to serve. A drag that turns into a scroll lets go. Keyboard: the left and right arrows turn the aim; hold Space to power up and let go to serve; Enter serves at half power. The keyboard line is hidden on touch-only devices.
- **The look:** a cream aim ring on the floor (`#FBF4E4`, radius 0.46 to 0.6 m), and a disc that fills it while you power up (35% opacity; the power runs from 0 to 1 and back every 1.8 s). The ball has cream, navy and orange panels. Its shadow falls straight down (the hall's lights are above), and grows paler and wider as the ball climbs (opacity 0.46 down to 0.12): that's how you read its height. Cream is the visitor's colour; orange stays his.
- **Him:** he reads the ball after a human delay, runs at a human speed, and digs (arms together) or reaches (a lunge). A dig pops the ball up towards the setter at the net. Once the ball has rested for 1.2 s, he goes back to his spot and the ball back to the server.
- **Outcomes** (`world.ts`): a dig opens a hard problem from his work (tagged "Hard problems from my work"); an ace opens a lesson (tagged "Lessons"); a fault gets one line (into the net, short, or out long or wide by a distance). The line shows in the words, as a polite status, and on the scoreboard, and the counters go up.
- The board's flight is a gravity-only arc. Phase 3 builds the real physics (CONSTRAINTS, Physics).

### Map dialog
- A modal `dialog` labelled "Hossein's day": `min(560px, 100vw - 24px)` wide, `--paper`, a 1.5 px edge, a 12 px radius and `0 5px 0` thickness, over a `rgba(15, 21, 34, 0.55)` backdrop. Padding 14px 16px 16px.
- **Top:** the heading (Tilt Warp, 28 px) and a quiet Close, whose accessible name is "Close the map".
- **The plan,** hidden from screen readers: the model from above, in a 280x176 SVG. The plinth `#D7CFBF` with an ink outline; the house `#D6A24C`, the office `#E3B4A0`, the gym `#E8E2D5` and the court `#2F807A`; a dashed route (ink, 2 px, dashes of 2 and 5) through the four stops; numbered circles (radius 9 px; the current one 11 px and filled with ink); and a dashed ring (radius 15 px) round the stop where he usually is now.
- **The now line,** between the plan and the list: the intro's sentence as it stands when the map opens ("It's Sunday, 20:52 in Padova." in bold, then where he usually is), 15 px in `--ink-2`. It's the dialog's description.
- **The list:** a `nav` with four links in journey order. Each is a 52 px block (an edge, `0 3px 0`, a 6 px radius) with a 30 px number circle (ink, 800), the place's heading (Tilt Warp, 20 px), and the chips "You are here" (inverted) and "I'm usually here now". No times of day: the chip goes by the real clock, and the story's times would contradict it.
- Opening it focuses the first link. A link closes the dialog, sets the hash, jumps (section 6) and returns the focus to the Map button without scrolling. Escape, Close or a click on the backdrop closes it.
- **Built in Phase 4.4** (`src/components/world/MapControl.tsx`): without JavaScript the bar's Map stays a link to the contents list in the document (`#map`); once the page runs it becomes the button that opens the dialog. "You are here" is the place the mark's orange dot sits on; "I'm usually here now" comes from the now line (below). Other pages keep a link to the home page's contents list.
- **Changed after Hossein's review (2026-12-13):** on a Sunday night "I'm usually here now" sat on Home, next to the story's "Morning", and read as the wrong time. The rows lost their times of day and the map shows the now line's sentence, so the time it goes by is in view. He OK'd the change on 2026-12-13 ("the rest are amazing!"). The now line also fills when the client router brings the home page back (`src/components/NowLineAfterNav.tsx`), where its inline script never runs; before, the line stayed empty and the map lost where he usually is.

### Theme toggle
- A three-way segmented control (Auto, Light, Dark): a group of `aria-pressed` buttons, 44 px tall, with one 1.5 px edge round the group and `0 3px 0` thickness; the pressed one is inverted. It's remembered on the device.
- It sits in the footer on every page (Phase 4.1), with a visible label, "Theme". A script before the first paint sets a remembered Light or Dark on `<html>`, so the page never flashes the other scheme. Its words ("Theme", "Auto", "Light", "Dark") are new copy waiting for Hossein's OK.

### Sound toggle
- On the board: a checkbox (a 22 px box inside a 44 px label), "Sound in the gym's play (off by default)", plus four Play buttons in the spec sheet (section 12).
- **Not on the site.** Phase 4.5 built it as a "Sound" button beside "Lite mode"; Hossein had it taken out with the rest of the sound on 2026-12-13 (section 12).

### Quality tier switch
- On the board: a segmented control in the spec sheet, with Auto, High, Low and Poster, remembered on the device (section 11). **Open** (13.6).

### Posters (no WebGL)
- One still per place fills the stage instead of the canvas, with a 300 ms crossfade between places. The camera is still set to the place, so pins, stems, cards and words land on the poster's parts (section 11).

### About: the start of the plain document
- One tall free area after the door, at most 1120 px wide, padding 48px 16px 24px. An h2 "About" in Tilt Warp, paragraphs (max 68ch), an h3 "My week" with his week, then a `nav` "Hossein's day" with the four places as links and their times, in 44 px rows.
- It's the skip link's target (`#facts`, focusable with `tabindex="-1"`).
- On the site the whole plain document continues here (WORLD.md, "The document under the world"). Its layout past this start isn't on the board. **Open** (13.6).

### Skip link
- "Skip to the facts", first in the page. It hides above the top until it's focused, then shows 12 px from the top-left: `--paper`, an edge, a 6 px radius, 700.

### Cut dim
- A black layer over the stage, at 55% for 160 ms, when the camera cuts (section 6).

### Footer
- `--ground`, with a 1.5 px edge on top. One centred row, 18 px apart: "Built with Claude Code", then a `nav` named "Pages" (the Quick menu's word) with CV, Now and Colophon, the Quick menu's button and the theme, at 15 px with a 44 px line height. It snaps at its end. The CV and Now links are at least 44 px wide, and the only plain links to those pages (Phase 5, for search engines), and they give every page a `nav` landmark.
- "Built with Claude Code" links to the case study "How I built this site with Claude Code" on every page (Hossein, 2026-12-14). The desk's "How I work" card lists it too.

### Pages and the document (Phase 4.1)
The board drew neither the inner pages nor the document past About's start. They're built from its parts:
- **Every page has the skim bar.** On a page other than home, the mark and the name link home, and Map links to the home page's map. The mark's orange dot sits on the place the page belongs to: a case study on the place whose prop opens it (the desk for the work apps, home for Crypto Alerts & Alarms and Flutter Cortex), the CV on the door (the envelope), Now on home.
- **Text sits on the ground; blocks hold things.** A block is `--paper` with a 1.5 px `--edge`, a 12 px radius and `0 4px 0` thickness: the case study's short version, a Now item, a project, a result, a contents row. The CV is one sheet, with `0 5px 0`.
- **Only the page title turns** (YROT), like the place the page belongs to; section headings stay straight.
- **A case study:** a "Home" link, the title, the lede and a meta line; the short version ("In short": problem, role, outcome, stacked under 480 px); Dig, Set, Spike and "What I'd do differently", 52 px apart; the stack as flat chips (labels, not buttons: `--paper-2`, no edge, no thickness); the links as buttons.
- **How it's built, without the world:** the layers as plates on one dashed axis, top to bottom. A plate is a small block (6 px radius, `0 3px 0`) with the layer's name and its detail. The marked layer is inverted. The first layer off the device has a wider gap above it (the network hop). A "board" view numbers its plates with ink circles, like the Map's. The callout follows on `--paper-2`. The plates are the drawing's words, so they need no other text alternative. It's HTML and CSS, not the brief's SVG: the text wraps, stays selectable, and reads in order.
- **Screenshots:** phone shots side by side (at least 140 px each), web shots full width, each with an edge and a thickness.
- **The document under the world:** at most 1120 px wide, text at 68ch. About and "My week"; the day as a contents list (four blocks with a number circle, the place's name in Tilt Warp and its time; four in a row from 760 px); then each place's section, which opens like its panel: the time, the mark's four dots with this place's in orange, and the heading turned like its place. Projects are blocks, two to a row from 900 px. A case study's layers are folded in a `details` ("How it's built"), since its page has them; an entry has no page of its own, so its layers start open. The headline results are three blocks with Tilt Warp numbers. From Tehran to Padova is a timeline on a dashed line. Contact is a row of buttons, the email one in the accent.
- **Links:** links that leave the home page are plain anchors. A full navigation keeps the page in the back/forward cache, so Back returns to the world as it was (checked in Chrome). Links into the home page and between other pages use Next.js links; the world starts and stops with its component, so the client router can't leave it broken or running.
- **The footer:** "Built with Claude Code", the Colophon link, the Quick menu's button and the theme switch, centred, wrapping on phones.

### Not on the board
- The Quick menu (Ctrl K or ⌘K) and the 404 page ("You walked off the map") are planned in WORLD.md but not drawn on the board. Designed and built in Phase 4.5 (below); Hossein OK'd both on 2026-12-13.
- The spec sheet under the board's world is board-only. Don't port it.

### Quick menu (Phase 4.5)
- **Opening it:** Ctrl K or ⌘K on any page, or the footer's quiet button, "Quick menu", with the shortcut in a `kbd` (⌘K on Apple devices, Ctrl K elsewhere; hidden where there's no hover, as on phones). The shortcut toggles it. It doesn't open over the Map. Its code loads when the browser is idle, so the first open is instant (`src/components/QuickMenu.tsx`, `QuickMenuDialog.tsx`).
- **The dialog:** like the Map dialog (`min(560px, 100vw - 24px)`, `--paper`, a 1.5 px edge, a 12 px radius, `0 5px 0` thickness, the same backdrop), but 10vh from the top: the heading "Quick menu" (Tilt Warp, 28 px) and a quiet Close, then a search field (48 px, 16 px text so phones don't zoom), then one list in three groups: Places (the four places' headings), Pages (CV, Now, Colophon and the case studies) and Actions ("Copy email address"; on the home page also the Lite switch). Items are 44 px tall, 700; the marked one is inverted (ink).
- **Keys:** the focus stays in the field (the APG's combobox with a listbox): typing filters (every word must match the name or its other words), the arrows move the mark and wrap round, Enter runs it, Escape closes it and gives the focus back where it was. A click runs an item too.
- **What the items do:** a place jumps there like the Map (on another page, it opens the home page at that place); a page opens it through the client router; Copy keeps the menu open and reads "Copied"; the Lite switch closes the menu and flips the same state as the switch on the page.
- Its words, OK'd by Hossein on 2026-12-13: "Quick menu", "⌘K", "Ctrl K", "Find a place, a page or an action", "Places", "Pages", "Actions", "Turn Lite mode on", "Turn Lite mode off", "Nothing matches".
- **Phase 5:** the search field's words show as a visible label above it (no placeholder); on a touch screen the heading takes the focus, so the keyboard doesn't cover the list until you tap the field; the case studies are also found by "case study", "work" and "project" (search words, not shown).

### Share images (Phase 5)
- One 1200x630 card per page (`scripts/render-og.mjs`, into `public/og/`): the page's place from the world's stills, at its own size with its middle right of the card, under a paper card like the world's panels (2 px edge, 16 px radius, `0 6px 0` thickness). On the card: the mark with the orange dot on the page's place, the page's title (Tilt Warp 66 px, YROT -8), its line (700 26 px, `--ink-2`), and the address. The home page's card shows the desk. Every word comes from the content layer, and the text alternative is the title and the place's scene description.

### 404 page (Phase 4.5)
- "You walked off the map" (WORLD.md's words), the lede "Error 404: there's no page at this address. Every page on the site is on the map below.", then the site from above as a tactical map (`src/components/page/TacticalMap.tsx`), with a real 404 status as before.
- **The map:** a drawing on paper in both schemes, fixed colours like the Map dialog's plan: terrain `#DCD5C6`, the walls' floor `#F1EDE4`, ink walls (5 px outside, 2 px for rooms) with doorways on the corridor's side. The home page is the house (`#D6A24C`) with the day's four stops drawn in it; CV, Now and Colophon are rooms on one wing (`#E8E2D5`), the case studies on the other (`#E3B4A0`), and the wings split their length between however many pages there are. The visitor stands outside the walls: an ink marker with an orange view cone and the chip "You are here", and an orange dashed way back in, through a gap in the wall and up the corridor to the house.
- **The hint at tactical shooters:** a grid with lettered columns and numbered rows, a north arrow, the marker with its view cone, a planned route. No game's names, maps or art (the fact base: "No game names, logos, maps or characters").
- **Two plans:** tall for phones (360 x 650: the house on top, the corridor up the middle) and wide from 760 px (720 x 440: the house on the left, the corridor in from the right). Every room is a real link laid over its room, in the sitemap's order, so names wrap and the focus ring shows; the drawing is hidden from screen readers. Room names are 700 15 px in fixed ink (14 px on the wide plan's work rooms); the house's is Tilt Warp 24 px, above its stops.
- Its words, OK'd by Hossein on 2026-12-13: the heading and lede above, and "N" on the north arrow.

## 11. Performance and fallbacks

### Tiers

| Tier | Auto picks it for | Pixel ratio, at most | Sun shadows | Gym lamps | Tilt-shift | Antialiasing |
|---|---|---|---|---|---|---|
| High | A fine pointer: desktops and laptops | 2 | 2048 px, soft | Yes | Yes | Yes |
| Mid | A coarse pointer: phones and tablets | 1.5 | 1024 px, soft | Yes | Yes | Yes |
| Low | In-app browsers that name themselves in the user agent (`LinkedInApp`, `FBAN`, `FBAV`, `Instagram`, `GSA/`, `Line/`), 2 GB of memory or less, or 4 cores or fewer | 1 | None | No | No | Not when the page starts at Low |
| Poster | No WebGL, or Poster chosen | | | | | |

- A browser that doesn't report its memory or its cores counts as 4 of each, so an unknown core count lands on Low. **Open** (13.13).
- **Stutter watch:** while something moves, the average frame time of each 36 frames is checked. Above 28 ms (slower than about 36 frames a second), the tier steps down one: High to Mid, Mid to Low. Only when the tier is Auto. Production also steps from Low to posters (CONSTRAINTS, Fallback); the board stops at Low.
- A tier change rebuilds the shadows and the blur pass in place, without a reload.

### Posters
- One still per place and orientation: portrait 585x1266 and landscape 1440x900 JPEGs (29 to 73 KB each on the board). They're rendered from the scene itself: `__board.posterFrame(i)` renders a place and returns a JPEG at quality 0.8.
- They show when there's no WebGL, when the Poster tier is chosen, and (in production) when Low still stutters. Everything else works on top of them: pins, cards, words and the scoreboard. A serve shows only its outcome, and a desk part lists its layers instead of coming apart.
- Ship them as files (`img-src 'self'`), and render them from the final scene at build time.
- **Built in Phase 4.4** (`scripts/render-posters.mjs`, `src/world/posters.ts`): one still per place in two shapes, portrait 640x800 for phones and landscape 1280x800 for wide screens (eight JPEGs, 27 to 62 KB), rendered from the built world, with each pin's anchor recorded in `src/world/posters.json`.
  - A still is fitted into the place's free frame rather than covering the stage, so the model is never under the words or the bar on any screen; the stage takes the still's own background colour around it. Its pins sit on the recorded anchors, so they land on the right parts on any screen, and they open the same cards. A desk part lists its layers.
  - **Changed from the board:** the gym's serve needs the world, so without it the gym shows its still and its words, and its play stays hidden (the board's poster showed a serve's outcome).
  - The page checks for WebGL before the world downloads, so a browser without it never loads the world's chunks (150 KB of script against 313 KB). If the lowest tier still stutters, the world stops and the posters take over.
  - Re-render them when the model changes: `npm run build`, then `node scripts/render-posters.mjs`.

### What the board costs

measure.mjs, 2026-12-12, board v3, at 390 px on a 4x-slowed CPU in headless Chrome. WebGL draws in software there, so its frame times don't stand for a phone's GPU.
- **JS:** 234.7 KB gzip: the board's inline script, 66.6 KB, and three.js r170 from jsDelivr, 168.1 KB. (The spec sheet gives three.js as 170.9 KB with `gzip -9`, 691.6 KB raw.)
- **Fonts:** 100.3 KB, two files. **HTML:** 83.8 KB gzip.
- **Ready** in 2.6 s. **Frames while scrolling:** 22.2 ms mean, 66.7 ms at p95, 6% over 34 ms. 3 long tasks while scrolling (584 ms).
- **CLS** 0.000. The **LCP element** is the intro's lede paragraph, which is HTML text.
- **Idle:** 0 animation frames in 2 s at the top and at the door.
- Per-frame triangles and draw calls are in section 5.

### In the real build
- Every word, card and the Map are HTML at build time. The world (the canvas, the overlays' positions, the play) is a client chunk loaded after LCP (CONSTRAINTS, LCP element and World chunks). Reserve its space before it loads (CLS 0.05 or less).
- three.js comes from npm and is bundled with the site, never from a CDN. Its size after bundling isn't measured: the Phase 3 spike measures the world's chunk and writes its budget into CONSTRAINTS.md. **Open** (13.11).
- If three.js costs too much, a hand-written renderer for this look (flat vertex colours, one shadowed sun, a few lamps, the tilt-shift pass, 4x4 maths) is estimated at 6 to 9 KB gzip, about 550 lines. That's an estimate, not a measurement.
- Keep the static geometry merged. Keep one mesh per pinned prop, for the rays and for culling. Merge each exploded view's parts per material if draw calls matter.

## 12. Sound

- **None.** Phase 4.5 built it from the board's recipes: off by default, a switch beside Lite mode, one quiet voice per place on arrival and the gym's play, all synthesized with Web Audio. Hossein had it taken out on 2026-12-13 ("get rid of the sound entirely!"). Its code, its words, the colophon's section and its tests went with it (CONSTRAINTS.md, exception W2). The board's spec sheet still holds the recipes; don't port them.

## 13. Open items

**Asked at the Phase 2 gate, or settled at review**

1. **UI words that weren't in `src/content`.** Settled for the four he was asked about (2026-12-12, "yes"); they're now in content as `homeUi.copy`, `homeUi.close`, `homeUi.emailPrefix` and `world.play.serve`.
   - "Copy": the visible label of both copy buttons (the bar, the door).
   - "Close": the visible label on the three home cards, the exploded-view card and the Map dialog, and the accessible names "Close: {card heading}" built from it.
   - "Serve the ball at me": the court button's accessible name. It's also how the hint's first sentence starts.
   - "Email: ": the hidden prefix that names the letterbox plate's link.
   - Joined names built from content strings with ": " or " · ". Settled (2026-12-13, "the rest are totally fine"): "Map: Open the map", "Envelope with my CV: CV (PDF)" and the plate's "Email: contact@hosseinhp.com". Still to confirm: "Padova, Italy · Remote preferred" and the course line "{issuer}, {date} · Verify".
   - If these controls ship, none of their words is in content yet: the theme ("UI scheme", "Auto", "Light", "Dark"); the tiers ("Try a tier (remembered on this device)", "Auto", "High", "Low", "Poster"). The sound's words ("Sound in the gym's play (off by default)", the four Play buttons, "Sound isn't available here") won't ship: the sound came out (section 12).
2. **Props drawn but not registered** in `src/content/props.ts`: the office desk, the gym's six hanging lights, the porch lamp, the hall behind the open door, the three teammates, and the ball with its aim ring. Settled: they're neutral, and WORLD.md allows teammates nobody could recognise. Done in Phase 3: each has an entry with `neutral` as its source (30 props in all).
3. **The mark.** He turned the board's mark down at the gate (2026-12-12) and asked for creative alternatives (`.private/concepts/phase2/marks/`). Settled on 2026-12-13: the four dots, in a row (section 4).
4. **Pins and the UI scheme.** Settled: fixed light pins in both schemes (section 2). On the board, pins use the scheme's tokens and turn dark in the dark scheme, while their stems and dots, the scene labels and the scoreboard keep fixed colours. The spec sheet's contrast table already lists pins as fixed.
5. **Dark edges.** Settled: the dark scheme's `--edge` is `#6E7B96` (3.82 on `--paper`, 3.41 on `--paper-2`, 4.29 on `--ground`). The thickness moves to its own token, `--depth`, which stays `#05080F` (section 2). On the board, `#05080F` was 1.23 on dark paper, so controls lost their edge.

**To decide in the build**

6. **Where things live.** Decided in the Phase 3 spike, for the home page: the bar, the intro, then `section#world` (the sticky stage and a track of four articles, `#world-home` to `#world-door`, with h3 headings under a hidden h2), then the plain document (`#facts`) with its ids unchanged (`#home` to `#door`). Without JavaScript, and in Lite mode, the world is hidden and the document is the page: a script before the first paint sets `js`, then `world-on` or `lite` on `<html>`, so the world's space is there from the start. With the world running, links to `#home` to `#door` land on the world's places. The Lite switch sits under the intro (its label, "Lite mode", OK'd on 2026-12-13). The inner pages, the document past About and the theme switch (in the footer) were designed in Phase 4.1 (section 10, "Pages and the document"). Phase 4.5 built what WORLD.md plans and the board didn't draw: the Quick menu (Ctrl K or ⌘K) with Lite mode and the 404 map (section 10), which Hossein OK'd on 2026-12-13, and the sound, which he had taken out (section 12). The tier switch stays in the board's spec sheet, which doesn't ship. Also open: what the world area shows without JavaScript (the board shows an empty stage with the words over it; posters would fit).
7. **Sound per place.** Settled on 2026-12-13: no sound at all. Phase 4.5 played each place's voice on arrival, and Hossein had the sound taken out (section 12).
8. **The DOM order of pins.** Decided in Phase 4.2: the pins live in the stage, in their place's overlay group, like the gym's court button. Tab goes through the bar, then the resting place's pins, then its words (section 7), and groups that aren't resting are `inert`. After a deep link the browser starts Tab at the place's article, so Shift+Tab reaches its pins. Settled in Phase 5 (2026-12-14): Tab follows the screen, and the desk's pins go top to bottom as they sit on screen: the monitor's three tabs, the Zebra, the MacBook, then the two phones.
9. **Posters.** Settled in Phase 4.4: rendered from the final scene by `scripts/render-posters.mjs` (section 11). Without the world the gym's play stays hidden; the board showed a serve's outcome. He agreed (2026-12-13).
10. **The banner's font.** Settled in Phase 3: the world loads the display face for the canvas on its own (`document.fonts.load`, with next/font's generated family name) before it draws the banner.
11. **The world's budget.** Set from the Phase 3 spike in CONSTRAINTS.md ("World chunks"): at most 200 KB gzip loaded later (162.0 KB measured, three.js 0.187 included), 100 draw calls and 30,000 triangles a frame (40 to 57 and about 18,000 measured).
12. **Physics and the serve control.** Phase 3 built the feel test's engine (`src/world/play/physics.ts`: drag, Magnus spin, a fixed 1/240 s step, a solver for speed and angle, the libero's reaction, speed and reach), with unit tests. Settled on 2026-12-13, Hossein's pick: touch and hold the court, then let go (the board's), and flick the ball up; plus the keyboard. The pull-back is gone.
13. **The auto tier rule** needs checking on real phones: 4 cores or fewer, 2 GB or less, and an unknown core count all land on Low. Gmail's in-app browser isn't detected, and CONSTRAINTS names it.
14. **The gym's words on phones.** The touch line (OK'd on 2026-12-13, shortened when the pull-back went) makes the gym's panel taller. Measured in Phase 3, the libero stands 65 px tall at 390x844 (67 on the board), 51 at 360x800, 45 at 360x640 (47 on the board, and right at the 45 px floor) and 48 at 1440x900. Decide after he plays it whether the words get shorter there.
15. **The content type.** Settled in Phase 4.3: `ExplodedView` now says the world draws each view as its own scene and the plates draw it without the world; `kind` only numbers a "board" view's plates, and `words` holds a scene's words that aren't layer names.

**Not tested**

16. **Safari and iOS.** The free scroll inside a snap area taller than the screen (About, any open card) relies on the browser letting the page rest anywhere inside it. Chrome does; Safari isn't checked. `inert` and `svh` need Safari 15.4 or later. What Safari reports for cores and memory (item 13) isn't checked either.
17. **Real mouse wheels.** Playwright's wheel acts like a trackpad with no momentum, so a short stroke snaps back. A notched wheel should move one place per notch, but that isn't tested. The keyboard is directional, and that was checked.
18. **The gym at 360x640** is 91 px taller than the screen (731 px). The camera waits while you read the rest. Nothing is cut, and no overlay sits under the words.

**Known small issues**

19. Two-place jumps across the gym-to-door flight (the desk and the door, either way) cut with the dim instead of gliding.
20. The glide's last 0.3% draws frames for about 0.2 to 0.3 s after the pins come on. It's invisible, but the loop runs.
21. Pricer's scene adds the most draw calls (94 at the desk), because every moving part is its own mesh.
22. On a phone, Parts Creator's 3D viewer and its message line are small.
23. The scoreboard's result line is empty, keeping its height, until the first serve.

**Board-only: don't port**

24. The spec sheet; the `__board` check hooks (keep the checks as tests instead); the CDN import and the Google Fonts link; the `data:` favicon; the "Board note" paragraph; the `board-c-*` storage keys; the unused CSS (`.head-dot`, `.play-row`, `.sb-title`); the unused paints; and the unused handles in the last `PATHS` entry. The spec sheet's renderer numbers (34 to 52 draw calls, about 17,800 to 19,200 triangles) are from version 2; section 5 has v3's.
