# The world plan: Hossein's day

The home page is one weekday in Hossein's life. Scrolling walks through it: home in the morning, the desk during the day, the gym in the evening, and the front door at night. Each place shows one side of him and holds the real content for that side. Everything here traces to the owner's answers of 2026-12-10 (`.private/NOTES.md`) or to the fact base.

Status: approved by Hossein on 2026-12-10 and built in Phases 3 and 4. DESIGN.md holds how it's drawn; changes he made since are noted where they apply.

## Rules every place follows

- **Every prop is a claim.** A prop is drawn only when it's true (the owner confirmed it) or neutral (a window, a lamp, a chair). Each place's table below lists every prop with its source. `src/content/props.ts` keeps each prop's claim and source, and the fact-trace audit checks it.
- **Simple English.** Short sentences and plain words that anyone can follow. No football anywhere, and no sports idioms outside the gym.
- **Play never gates content.** Each place's content is also a plain HTML section, in the same order, under the world.
- **One character, never a likeness.** A graphic character stands for Hossein in every place. It's drawn in code, it's never a photo, and it has no likeness to his face. Later it can become his GitHub avatar, LinkedIn banner and share images.
- **Nobody else is drawn as a person they could be recognised as.** His wife appears only in words, in the "where I usually am" line. Teammates, if drawn, are generic figures.

## The journey

| Stop | Place | Light | What it says | What the visitor does |
|---|---|---|---|---|
| 1 | Home | Morning | Who he is outside work: his side projects, what he's learning, games | Looks around and taps things |
| 2 | Desk | Day | His job and the apps he built | Taps an object: it comes apart into how its app is built |
| 3 | Gym | Evening | He plays volleyball, as a libero | Serves at him; he tries to dig it |
| 4 | Door | Night | How to reach him | Emails him or takes the CV |

- **Scrolling is travel.** Native scrolling drives the camera from stop to stop, so nothing hijacks the scroll. At each stop the camera settles, the place's words appear, and the place becomes interactive. The visitor can always scroll past.
- **The light follows the story.** It goes from morning at home to night at the door, and blends between stops as the camera travels.
- **The day shown is a Monday or a Wednesday,** the days he's both at the office and at volleyball. So the desk is his office desk. The words never name the day.
- **Deep links:** `/#home`, `/#desk`, `/#gym` and `/#door`.
- **Reduced motion:** the camera cuts from stop to stop, nothing moves in parallax, objects don't animate apart, and a served ball shows where it lands without the flight.

## Stop 1: Home (morning)

**What it says:** "Home is where my free time goes: my side projects, what I'm learning, and games."

**Interaction:** no game. Every prop that opens something is a real button. Choosing one opens a short card beside it, and the visitor can close it or choose another.

| Prop | Claim | Source | Opens |
|---|---|---|---|
| Shelf with course badges | He completed the two Claude Academy courses and the freeCodeCamp certificate, and is learning Python | PF:34-36, PF:40, PF:941; owner 2026-12-10 | "What I'm learning": the courses, with their verify links, and the Python line |
| Laptop | His side projects, from his free time: Crypto Alerts & Alarms and Flutter Cortex | owner 2026-12-10; PF §9, §10 | "My own projects": both, side by side, each with a link to its case study. Neither is featured |
| Gaming setup: a desktop PC with a monitor, keyboard, mouse and headset | He plays tactical shooters on a desktop PC | owner 2026-12-10 | "Games": one line. No game names, logos, maps or characters |
| Window, lamp, sofa | Nothing | neutral | Nothing |

**The character:** at the laptop.

**Scene text alternative:** "Home in the morning: a sunny room with a shelf of course badges, a laptop and a gaming setup. Hossein sits at the laptop."

## Stop 2: The desk (day)

**What it says:** "I've been a Mobile & Frontend Engineer at CodeBeeX in Padova since April 2024." The world adds: "The Android phones, the scanner, the monitor and the MacBook each open a piece of my work."

**Interaction:** each work object is a button. Choosing one makes it come apart into the layers of how its app is built (the exploded view). A short card appears beside it: what the app is, his role, one result, and a link to the case study or the entry. With reduced motion, the layers appear as a list, with no animation.

| Prop | Claim | Source | Opens |
|---|---|---|---|
| MacBook with an external monitor | His work machine | owner 2026-12-10 | MacBook: "How I work", the layers of his workflow: the project template, the CLAUDE.md guides (he wrote Yard Manager's and Pricer's), Claude Code, code review, releases |
| Monitor, three browser tabs | The web apps inside Odoo | PF §2, §5, §6 | One tab each: Parts Creator, Pricer, Multiplier Analysis |
| Android test phone 1 | Runs Photo Shark | owner 2026-12-10; PF §1 | Photo Shark |
| Android test phone 2 | Runs Yard Manager | owner 2026-12-10; PF §4 | Yard Manager |
| Zebra handheld scanner | Inventory Genius runs on Zebra handhelds and reads their built-in laser scanner | owner 2026-12-10; PF:668 | Inventory Genius |
| iPhone | He tests on one | owner 2026-12-10 | Nothing (true scenery) |
| Desk lamp, chair, window | Nothing | neutral | Nothing |

**The character:** sitting at the desk.

**Scene text alternative:** "Hossein's desk in daylight: a MacBook and a monitor, two Android test phones, an iPhone and a Zebra handheld scanner. Hossein sits at the desk."

## Stop 3: The gym (evening)

**What it says:** "Twice a week I play libero for Trip2Islanda, a team in Padova that plays in a UISP league. I've played volleyball since 2025. The libero is the team's defender: the player who receives serves and keeps hard-hit balls off the floor."

**Interaction: serve at him.** The visitor serves with their own hand: touch and hold the court, then let go, or flick the ball up (Hossein's pick after he played it in Phase 3). The ball flies by real physics: gravity, air drag and spin, at a fixed step. The libero reads the ball and moves to it, with a human reaction time and reach, so the result comes from the serve, not from chance. The only randomness is a float serve's wobble.

| Outcome | When | Opens |
|---|---|---|
| Dig | He reaches the ball | The next hard problem from his work, and what the code does about it, with a link to the project (`hard-problems.ts`) |
| Ace | The serve lands in his court out of his reach | A lesson: a problem that got through, and what he learned (`lessons` in `hard-problems.ts`) |
| Fault | Into the net, or out | One line that says why ("Out, long by 0.8 m."), and the next ball is ready |

- No outcome is a dead end. A new serve can start while the last ball is still rolling.
- **The scoreboard** keeps this visit's score, "Your aces" against "My digs", with his three headline results on its side panels, each with its project.
- **Keyboard:** the arrows aim, and holding Space powers up the serve; letting go serves. The same physics apply.
- **Captions:** a live region says each outcome ("Dug!", "Ace!", "Into the net.").

| Prop | Claim | Source | Opens |
|---|---|---|---|
| School gym (court, net, lines, high windows, wall bars) | He plays in a school gym in Padova | owner 2026-12-10 | Nothing |
| Team banner "Trip2Islanda", drawn in navy, orange and cream | His team, in its colours. No logo file and no mascot | owner 2026-12-10 | Nothing |
| Libero jersey in the team's colours, contrasting with his teammates' | He's the team's libero (a libero's jersey contrasts with the team's, by the rules) | owner 2026-12-10 | Nothing |
| Scoreboard | This visit's score, plus his three headline results | `results` in `site.ts` | Nothing |
| The school's name | Never shown | owner 2026-12-10 | Not drawn |

**The character:** the libero, low and ready, in the back of the court.

**Scene text alternative:** "A school gym in the evening, with a Trip2Islanda banner on the wall. Hossein, the libero, waits in his team's colours to receive your serve."

## Stop 4: The door (night)

**Heading:** "Contact". **What it says:** "That's my day. Want to work together? Email me."

**Interaction:** real links and one button, with no form and no gimmick.

| Prop | Claim | Source | Opens |
|---|---|---|---|
| Front door with a letterbox | Nothing (his home's door, unidentifiable) | neutral | Nothing |
| The email address on the letterbox | contact@hosseinhp.com | PF:12 | A mailto link, and a copy button next to it |
| An envelope | His CV | the served Software Engineer CV | The PDF |

LinkedIn and GitHub sit next to them as plain links, not drawn props (PF:14-15).

**The character:** at the open door.

**Scene text alternative:** "Hossein's front door at night. His email address is on the letterbox."

## The map

- A "Map" button in the always-visible bar opens a small overview of the day: the time in Padova now, and the four stops in order. (Each stop showed its time of day at first. Next to "I'm usually here now" those read as the wrong time, so they came off at Hossein's review, 2026-12-13.)
- It marks where the visitor is ("You are here") and where Hossein usually is right now ("I'm usually here now").
- Every stop is a link, so the map doubles as the table of contents for the keyboard and screen readers (a `nav` landmark).

## Where I usually am right now

A line near the top and on the map, always worded with "usually", from his real week in Padova's time zone (Europe/Rome):

| When | Where | Line |
|---|---|---|
| Monday, Wednesday and Friday, 8:30 to 17:30 | Desk (office) | "I'm usually at my desk at the CodeBeeX office." |
| Tuesday and Thursday, 8:30 to 17:30 | Desk (home) | "I'm usually at my desk at home." |
| Monday and Wednesday, 21:00 to 23:00 | Gym | "I'm usually at volleyball with Trip2Islanda." |
| Any other time | Home | "I'm usually at home, or spending time with my wife." |

- The line opens with "It's Tuesday, 15:10 in Padova." for the current day and time.
- **Without JavaScript,** the page shows his week as plain text instead.
- **Exact by choice:** Hossein chose the exact version on 2026-12-10.

## The always-visible bar

- Name and the LinkedIn headline
- "Padova, Italy · Remote preferred"
- "Open to new roles"
- Email, with a copy button
- CV
- Map

It's fully in the HTML and readable with no interaction. A "Skip to the facts" link jumps past the world.

## The document under the world

Plain HTML sections, in journey order. They're also the no-JS page, Lite mode and what search engines read.

1. **Intro:** the name, the intro line ("I'm a software engineer. Mobile apps and web frontends are my strongest skills, and I'm now learning AI engineering."), about, and his week.
2. **Home:** what he's learning, his own projects (Crypto Alerts & Alarms and Flutter Cortex) and games.
3. **Desk:** his job at CodeBeeX, then the work apps (Photo Shark, Parts Creator, Inventory Genius, Yard Manager, Pricer, Multiplier Analysis) with how each is built, then how he works and his earlier job.
4. **Gym:** volleyball, the hard problems and the lessons (the play's outcomes, as text), and the headline results.
5. **From Tehran to Padova:** both degrees and the first job.
6. **Door:** contact and the CV.

## Extras, and where they live

- **Quick menu (Ctrl K or ⌘K):** jump to any place or page, copy the email, turn Lite mode on or off. A plain name, replacing the first build's "callouts".
- **404:** "You walked off the map", a top-down tactical map of the site that hints at tactical shooters with no game names or art. It returns a real 404 status.
- **Sound:** none. Phase 4.5 built a quiet sound per place, off by default; Hossein had it taken out on 2026-12-13 ("get rid of the sound entirely!").
- **Lite mode:** the same content without the drawings and the game. It's remembered.

## Decided later

- **The serve control:** settled in Phase 3, after he played it: touch and hold the court, then let go, or flick the ball up; plus the keyboard.
- **The art direction:** settled in Phase 2 (DESIGN.md).
- **The CV PDF's header:** settled on 2026-12-10: the site serves its own copy of the CV, whose header reads "Padova, Italy | Remote preferred".
- **Before launch:** whether the Flutter Cortex repository is public.
