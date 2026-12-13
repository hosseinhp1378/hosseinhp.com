// The sounds (DESIGN.md, section 12), ported from the board: made on the spot
// with Web Audio, with no files. This part loads only once sound is on
// (./bus). The gym's play sounds go straight to the speakers; each place's
// voice goes through its own gain, so a new place's voice cuts the last one
// short instead of piling up on it.
import type { Cue } from "./bus";

export type Synth = {
  cue: (kind: Cue, delay?: number) => void;
  voice: (place: number) => void;
};

export function makeSynth(c: AudioContext): Synth {
  // 3.2 s of white noise, the longest any sound needs; each use starts at a random point
  const noise = c.createBuffer(1, Math.floor(c.sampleRate * 3.2), c.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const hiss = (t: number, secs: number, to: AudioNode) => {
    const n = c.createBufferSource();
    n.buffer = noise;
    n.connect(to);
    n.start(t, Math.random() * Math.max(0, 3.2 - secs), secs);
  };
  const filter = (type: BiquadFilterType, freq: number, q?: number) => {
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    if (q !== undefined) f.Q.value = q;
    return f;
  };

  /** From silence to `peak` in `a` s and back by `dur` s. */
  const env = (node: AudioNode, t: number, a: number, peak: number, dur: number, to: AudioNode = c.destination) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    node.connect(g);
    g.connect(to);
    return g;
  };

  /** A struck ball: a sine that falls to 55% of its pitch, with a click of noise above `hp` Hz. */
  const thump = (t: number, freq: number, peak: number, dur: number, click: number, hp: number, to: AudioNode = c.destination) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + dur);
    env(o, t, 0.004, peak, dur, to);
    o.start(t);
    o.stop(t + dur + 0.05);
    const f = filter("highpass", hp);
    hiss(t, 0.08, f);
    env(f, t, 0.002, click, 0.07, to);
  };
  const SERVE = [190, 0.5, 0.12, 0.25, 1800] as const;
  const DIG = [150, 0.55, 0.14, 0.2, 900] as const;
  const FLOOR = [95, 0.35, 0.18, 0.12, 600] as const;

  /** Sneakers on the court: a triangle chirp, rising to 3.4 kHz. */
  const squeak = (t: number, from: number, to: number, peak: number, dur: number, out: AudioNode = c.destination) => {
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + 0.07);
    env(o, t, 0.006, peak, dur, out);
    o.start(t);
    o.stop(t + dur + 0.03);
  };

  const cue = (kind: Cue, delay = 0) => {
    const t = c.currentTime + delay;
    if (kind === "serve") thump(t, ...SERVE);
    else if (kind === "dig") thump(t, ...DIG);
    else if (kind === "floor") thump(t, ...FLOOR);
    // he squeaks on about a third of the chances
    else if (Math.random() <= 0.35) squeak(t, 2300 + Math.random() * 600, 3400, 0.05, 0.09);
  };

  // The gym's big room: a 1.6 s reverb. Its echo is made once; each visit gets its own node.
  let echo: AudioBuffer | null = null;
  const reverb = () => {
    if (!echo) {
      const len = Math.floor(c.sampleRate * 1.6);
      echo = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = echo.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      }
    }
    const room = c.createConvolver();
    room.buffer = echo;
    return room;
  };

  /** One quiet voice per place, about 3 s, in the day's order. */
  const VOICES: ((t: number, out: GainNode) => void)[] = [
    // home, morning: soft room tone, and birds outside the window
    (t, out) => {
      const f = filter("lowpass", 700);
      hiss(t, 3, f);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 1.2);
      g.gain.linearRampToValueAtTime(0.0001, t + 3);
      f.connect(g).connect(out);
      for (const [d, fr] of [[0.6, 3200], [0.75, 3900], [1.7, 2900], [1.82, 3600], [2.3, 4100]]) {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(fr, t + d);
        o.frequency.exponentialRampToValueAtTime(fr * 1.25, t + d + 0.08);
        env(o, t + d, 0.01, 0.035, 0.1, out);
        o.start(t + d);
        o.stop(t + d + 0.14);
      }
    },
    // desk, day: a low hum under typing
    (t, out) => {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = 58;
      env(o, t, 0.3, 0.02, 2.8, out);
      o.start(t);
      o.stop(t + 2.9);
      let d = 0.15;
      for (let i = 0; i < 16; i++) {
        d += 0.08 + Math.random() * 0.12 + (i % 5 === 4 ? 0.25 : 0);
        const f = filter("bandpass", 2400 + Math.random() * 1600, 3);
        hiss(t + d, 0.03, f);
        env(f, t + d, 0.002, 0.18, 0.04, out);
      }
    },
    // gym, evening: a serve, a squeak, the dig and the ball on the floor, in the big room
    (t, out) => {
      const wet = c.createGain();
      wet.gain.value = 0.35;
      const room = reverb();
      room.connect(wet).connect(out);
      const both = c.createGain();
      both.connect(out);
      both.connect(room);
      thump(t + 0.1, ...SERVE, both);
      squeak(t + 0.7, 2400, 3500, 0.06, 0.1, both);
      thump(t + 1.25, ...DIG, both);
      thump(t + 2.1, ...FLOOR, both);
    },
    // door, night: wind that comes and goes, and far crickets
    (t, out) => {
      const f = filter("lowpass", 380);
      hiss(t, 3.2, f);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 1.1);
      g.gain.linearRampToValueAtTime(0.02, t + 2);
      g.gain.linearRampToValueAtTime(0.0001, t + 3.2);
      f.connect(g).connect(out);
      for (let k = 0; k < 9; k++) {
        const at = t + 0.4 + k * 0.32;
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = 4300;
        const pulses = c.createGain();
        pulses.gain.value = 0;
        for (let p = 0; p < 4; p++) {
          pulses.gain.setValueAtTime(1, at + p * 0.035);
          pulses.gain.setValueAtTime(0, at + p * 0.035 + 0.018);
        }
        const level = c.createGain();
        level.gain.value = 0.012;
        o.connect(pulses).connect(level).connect(out);
        o.start(at);
        o.stop(at + 0.16);
      }
    },
  ];

  let playing: GainNode | null = null;
  const voice = (place: number) => {
    const make = VOICES[place];
    if (!make) return;
    const t = c.currentTime + 0.05;
    // the last place's voice fades out under this one
    if (playing) {
      playing.gain.setTargetAtTime(0, c.currentTime, 0.05);
      const old = playing;
      setTimeout(() => old.disconnect(), 400);
    }
    const out = c.createGain();
    out.connect(c.destination);
    playing = out;
    make(t, out);
  };

  return { cue, voice };
}
