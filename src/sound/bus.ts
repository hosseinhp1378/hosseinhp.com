// Sound (DESIGN.md, section 12): off by default, and remembered on this
// device. This small part holds the switch, the audio context and where the
// visitor is; the synth (./synth) loads only once sound is on. Browsers start
// audio only from a user's gesture: the switch's click, or the first tap or key
// of a visit that remembered sound on. Making the first context starts the
// audio device and holds the page for about 120 ms, so it waits until the
// gesture's paint (afterPaint), still inside the second for which WebKit
// carries a gesture into a timer, as iOS needs.
import type { Synth } from "./synth";

/** The gym's play: the serve, a squeak of his sneakers, the dig, the ball on the floor. */
export type Cue = "serve" | "squeak" | "dig" | "floor";

const KEY = "sound";
type AudioCtor = typeof AudioContext;
let ac: AudioContext | null = null;
let synth: Synth | null = null;
let loading = false;
/** The place the camera rests on (-1 between places), and the last one whose voice played. */
let here = -1;
let voiced = -1;

const audioCtor = (): AudioCtor | undefined =>
  typeof window === "undefined" ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext);

export const soundWorks = () => audioCtor() !== undefined;
export const soundOn = () => document.documentElement.classList.contains("sound");

/** 50 ms: after the gesture's paint, and well inside WebKit's one second. */
const afterPaint = (run: () => void) => window.setTimeout(run, 50);

/** Starts or resumes the context. Only works inside a user's gesture the first time. */
function wake() {
  const C = audioCtor();
  if (!C) return;
  if (!ac) {
    ac = new C();
    // iOS unlocks the context for good once something plays inside the gesture
    const silence = ac.createBufferSource();
    silence.buffer = ac.createBuffer(1, 1, 22050);
    silence.connect(ac.destination);
    silence.start(0);
  }
  if (ac.state !== "running") void ac.resume();
  if (!synth && !loading) {
    loading = true;
    const started = ac;
    void import("./synth").then((m) => {
      synth = m.makeSynth(started);
      // turned on while resting at a place: its voice says so
      if (soundOn() && here >= 0) speak(here);
    });
  }
}

function speak(place: number) {
  if (!synth || !ac) return;
  if (ac.state !== "running") void ac.resume();
  voiced = place;
  synth.voice(place);
}

/** The switch: on or off, remembered on this device. Call it from the user's click or key. */
export function setSound(on: boolean) {
  document.documentElement.classList.toggle("sound", on);
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
  if (!on) {
    void ac?.suspend();
    return;
  }
  // a context that exists only resumes, which is quick
  if (ac) wake();
  else afterPaint(wake);
  if (synth && here >= 0) speak(here);
}

// The events that count as a user's gesture for starting audio.
const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;

/** A visit that remembered sound on: the switch shows it, and the context waits for the first gesture. */
export function restoreSound() {
  let on = false;
  try {
    on = localStorage.getItem(KEY) === "1";
  } catch {
    on = false;
  }
  if (!on || !soundWorks()) return;
  document.documentElement.classList.add("sound");
  if (ac?.state === "running") return;
  // iOS counts only some of these as a gesture, so this listens until the audio runs
  const unlock = () => {
    if (ac?.state === "running") {
      for (const type of GESTURES) removeEventListener(type, unlock, true);
      return;
    }
    if (soundOn()) afterPaint(wake);
  };
  for (const type of GESTURES) addEventListener(type, unlock, true);
}

/** The world, or the posters, rests at a place (-1 when it leaves): its voice plays once per arrival. */
export function arrive(place: number) {
  here = place;
  if (place >= 0 && place !== voiced && soundOn()) speak(place);
}

/** A sound from the gym's play, `delay` seconds from now. */
export function cue(kind: Cue, delay = 0) {
  if (!synth || !ac || !soundOn()) return;
  if (ac.state !== "running") void ac.resume();
  synth.cue(kind, delay);
}
