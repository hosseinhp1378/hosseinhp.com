import type { World } from "../types";

// Hossein's day (WORLD.md): one weekday, home in the morning to the front door
// at night. Every prop is a claim, registered with its source in
// src/content/props.ts.

export const world: World = {
  name: "Hossein's day",
  intro:
    "Scroll through one of my weekdays: home in the morning, my desk during the day, volleyball in the evening, and my front door at night.",
  keyboard: "Keyboard: Page Down moves to the next place.",
  map: {
    label: "Map",
    open: "Open the map",
    close: "Close the map",
    youAreHere: "You are here",
    usuallyHere: "I'm usually here now",
  },
  places: [
    {
      id: "home",
      name: "Home",
      time: "Morning",
      heading: "Home",
      paragraphs: ["Home is where my free time goes: my side projects, what I'm learning, and games."],
      hint: "Choose the shelf, the laptop or the gaming setup.",
      props: [
        {
          id: "shelf",
          name: "Shelf with course badges",
          opens: { card: "learning" },
        },
        {
          id: "laptop",
          name: "Laptop",
          opens: { card: "own-projects" },
        },
        {
          id: "gaming",
          name: "Gaming setup",
          opens: { card: "games" },
        },
        { id: "window", name: "Window" },
        { id: "lamp", name: "Lamp" },
        { id: "sofa", name: "Sofa" },
      ],
      cards: [
        {
          id: "learning",
          heading: "What I'm learning",
          paragraphs: [
            "I'm learning AI engineering: building with the Claude API and the Model Context Protocol.",
            "In early December 2026 I finished the official Python Tutorial and Exercism's Python track.",
          ],
          courses: true,
        },
        {
          id: "own-projects",
          heading: "My own projects",
          paragraphs: ["Two projects from my free time."],
          projects: ["crypto-alerts", "flutter-cortex"],
        },
        {
          id: "games",
          heading: "Games",
          paragraphs: ["I play tactical shooters."],
        },
      ],
      scene:
        "Home in the morning: a sunny room with a shelf of course badges, a laptop and a gaming setup. Hossein sits at the laptop.",
    },
    {
      id: "desk",
      name: "Desk",
      time: "Day",
      heading: "My desk",
      paragraphs: ["I've been a Mobile & Frontend Engineer at CodeBeeX in Padova since April 2024."],
      hint: "The Android phones, the scanner, the monitor and the MacBook each open a piece of my work. Choose one to see how it's built.",
      // in the order they sit on screen, top to bottom, which is the Tab order
      props: [
        {
          id: "tab-parts-creator",
          name: "Monitor tab: Parts Creator",
          opens: { project: "parts-creator" },
        },
        {
          id: "tab-pricer",
          name: "Monitor tab: Pricer",
          opens: { project: "pricer" },
        },
        {
          id: "tab-multiplier-analysis",
          name: "Monitor tab: Multiplier Analysis",
          opens: { project: "multiplier-analysis" },
        },
        {
          id: "zebra",
          name: "Zebra scanner: Inventory Genius",
          opens: { project: "inventory-genius" },
        },
        {
          id: "macbook",
          name: "MacBook: how I work",
          opens: { card: "how-i-work" },
        },
        {
          id: "phone-photo-shark",
          name: "Android phone: Photo Shark",
          opens: { project: "photo-shark" },
        },
        {
          id: "phone-yard-manager",
          name: "Android phone: Yard Manager",
          opens: { project: "yard-manager" },
        },
        { id: "iphone", name: "iPhone" },
        { id: "desk-lamp", name: "Desk lamp" },
        { id: "chair", name: "Chair" },
        { id: "office-window", name: "Window" },
        { id: "office-desk", name: "Office desk" },
      ],
      cards: [
        {
          id: "how-i-work",
          heading: "How I work",
          paragraphs: ["I work AI-assisted with Claude Code."],
          projects: ["how-i-built-this"],
          exploded: {
            layers: [
              { id: "template", name: "Project template", detail: "New Flutter apps at CodeBeeX start from the layered template I wrote." },
              {
                id: "guide",
                name: "CLAUDE.md guides",
                detail: "An app's architecture and rules, written down for agents and people. I wrote the ones for Yard Manager (741 lines) and Pricer.",
              },
              { id: "claude", name: "Claude Code", detail: "Set up in every repository I work on at CodeBeeX." },
              { id: "review", name: "Code review", detail: "I review nearly all pull requests from other contributors." },
              { id: "release", name: "Releases", detail: "Releases go out on release branches, and in most of my apps I merge them myself." },
            ],
            focus: "guide",
            kind: "board",
            callout: "Written-down rules keep coding agents on the app's architecture.",
            caption:
              "How I work at CodeBeeX: the project template, CLAUDE.md guides, Claude Code, code review and releases. The guides are marked: written-down rules keep coding agents on the app's architecture.",
          },
        },
      ],
      scene:
        "Hossein's desk in daylight: a MacBook and a monitor, two Android test phones, an iPhone and a Zebra handheld scanner. Hossein sits at the desk.",
    },
    {
      id: "gym",
      name: "Gym",
      time: "Evening",
      heading: "Volleyball",
      paragraphs: [
        "Twice a week I play libero for Trip2Islanda, a team in Padova that plays in a UISP league. I've played volleyball since 2025.",
        "The libero is the team's defender: the player who receives serves and keeps hard-hit balls off the floor.",
      ],
      props: [
        {
          id: "court",
          name: "School gym",
        },
        {
          id: "banner",
          name: "Team banner",
        },
        {
          id: "jersey",
          name: "Libero jersey",
        },
        {
          id: "scoreboard",
          name: "Scoreboard",
        },
        { id: "gym-lights", name: "Hanging lights" },
        { id: "teammates", name: "Teammates" },
        { id: "ball", name: "Ball" },
      ],
      cards: [],
      scene:
        "A school gym in the evening, with a Trip2Islanda banner on the wall. Hossein, the libero, waits in his team's colours to receive your serve.",
    },
    {
      id: "door",
      name: "Door",
      time: "Night",
      heading: "Contact",
      paragraphs: ["That's my day. Want to work together? Email me."],
      props: [
        { id: "front-door", name: "Front door" },
        { id: "letterbox", name: "Letterbox" },
        { id: "envelope", name: "Envelope with my CV" },
        { id: "porch-lamp", name: "Porch lamp" },
        { id: "hall", name: "Hall" },
      ],
      cards: [],
      scene: "Hossein's front door at night. His email address is on the letterbox.",
    },
  ],
  rhythm: {
    timeZone: "Europe/Rome",
    now: "It's {day}, {time} in Padova.",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    // Minutes after midnight: 8:30 is 510, 17:30 is 1050, 21:00 is 1260, 23:00 is 1380.
    slots: [
      { days: [1, 3, 5], from: 510, to: 1050, place: "desk", line: "I'm usually at my desk at the CodeBeeX office." },
      { days: [2, 4], from: 510, to: 1050, place: "desk", line: "I'm usually at my desk at home." },
      { days: [1, 3], from: 1260, to: 1380, place: "gym", line: "I'm usually at volleyball with Trip2Islanda." },
    ],
    otherwise: { place: "home", line: "I'm usually at home, or spending time with my wife." },
    heading: "My week",
    week: [
      "On weekdays from 8:30 to 17:30 I'm usually at my desk: at the CodeBeeX office on Monday, Wednesday and Friday, and at home on Tuesday and Thursday.",
      "On Monday and Wednesday from 21:00 to 23:00 I usually play volleyball.",
      "The rest of the time I'm usually at home, or spending time with my wife.",
    ],
  },
  play: {
    hint: "Serve the ball at me. If I dig it, you'll see a hard problem from my work. If your serve beats me, you'll see a lesson.",
    serve: "Serve the ball at me",
    touch: "Touch the court and hold to power up, then let go. Or flick the ball up.",
    keyboard: "Keyboard: the left and right arrow keys aim. Hold Space to power up, and let go to serve. Enter serves at once.",
    outcomes: {
      dig: "Dug! I got to it.",
      ace: "Ace! It landed out of my reach.",
      net: "Into the net.",
      short: "Short: it didn't cross the net.",
      outLong: "Out, long by {distance} m.",
      outWide: "Out, wide by {distance} m.",
    },
    scoreboard: { label: "Scoreboard", aces: "Your aces", digs: "My digs" },
    banner: "Trip2Islanda",
    hardProblems: {
      heading: "Hard problems from my work",
      intro: "Each dig in the gym opens one: a real problem from a project I worked on, and what the code does about it.",
    },
    lessons: {
      heading: "Lessons",
      intro: "Each ace in the gym opens one: a problem that got through, and what I changed.",
    },
    results: "Results from my work",
  },
};
