/**
 * Renders "The Rise of Excellence" score to a 48 kHz / 24-bit WAV.
 *
 * The browser plays the same cue sheet through Web Audio (lib/reveal/score.ts).
 * Headless environments have no audio device, so the master film's soundtrack
 * is rendered here with a small additive/convolution engine that follows the
 * same cues: sub rumble, air, shimmer, molten sweep, bells, pad swell, impact
 * and tail.
 */
import fs from "node:fs/promises";

const SR = 48000;
const DURATION = 12.1;
const N = Math.ceil(SR * DURATION);

const dry = { l: new Float32Array(N), r: new Float32Array(N) };
const send = { l: new Float32Array(N), r: new Float32Array(N) };

const TAU = Math.PI * 2;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

let seed = 20101;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const noise = () => rnd() * 2 - 1;

function put(
  i: number,
  v: number,
  pan: number,
  wet: number,
  gain = 1,
) {
  if (i < 0 || i >= N) return;
  const p = clamp(pan, -1, 1);
  const gl = Math.cos(((p + 1) * Math.PI) / 4);
  const gr = Math.sin(((p + 1) * Math.PI) / 4);
  const s = v * gain;
  dry.l[i] += s * gl;
  dry.r[i] += s * gr;
  if (wet > 0) {
    send.l[i] += s * gl * wet;
    send.r[i] += s * gr * wet;
  }
}

const env = (x: number, a: number, d: number, sustain = 0, hold = 0) => {
  if (x < 0) return 0;
  if (x < a) return x / a;
  if (x < a + hold) return 1;
  const k = (x - a - hold) / d;
  if (k >= 1) return sustain;
  return 1 + (sustain - 1) * k;
};

/** A sine/triangle voice with optional pitch glide. */
function voice(opts: {
  t0: number;
  dur: number;
  f0: number;
  f1?: number;
  type?: "sine" | "tri";
  attack?: number;
  decay?: number;
  gain: number;
  pan?: number;
  wet?: number;
  vibrato?: number;
  vibratoRate?: number;
}) {
  const {
    t0,
    dur,
    f0,
    f1 = f0,
    type = "sine",
    attack = 0.01,
    gain,
    pan = 0,
    wet = 0.4,
    vibrato = 0,
    vibratoRate = 5,
  } = opts;
  const i0 = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  let phase = 0;
  for (let k = 0; k < n; k++) {
    const x = k / SR;
    const u = k / n;
    const f = f1 * Math.pow(f0 / f1, 1 - u) * (1 + vibrato * Math.sin(TAU * vibratoRate * x));
    phase += (TAU * f) / SR;
    const a = env(x, attack, dur - attack, 0);
    let s = Math.sin(phase);
    if (type === "tri") s = (2 / Math.PI) * Math.asin(Math.sin(phase));
    put(i0 + k, s * a * gain, pan, wet);
  }
}

/** Filtered noise band with a moving centre frequency. */
function noiseBand(opts: {
  t0: number;
  dur: number;
  f0: number;
  f1: number;
  q?: number;
  mode?: "band" | "low" | "high";
  gain: number;
  attack?: number;
  release?: number;
  pan?: number;
  wet?: number;
}) {
  const {
    t0,
    dur,
    f0,
    f1,
    q = 1,
    mode = "band",
    gain,
    attack = 0.15,
    release = 0.4,
    pan = 0,
    wet = 0.5,
  } = opts;
  const i0 = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  let low = 0;
  let band = 0;
  let high = 0;
  for (let k = 0; k < n; k++) {
    const u = k / n;
    const fc = f1 * Math.pow(f0 / f1, 1 - u);
    const f = 2 * Math.sin((Math.PI * Math.min(fc, SR / 6)) / SR);
    const damp = 1 / q;
    const input = noise();
    // state variable filter
    low += f * band;
    high = input - low - damp * band;
    band += f * high;
    let s = mode === "low" ? low : mode === "high" ? high : band;
    const a =
      env(k / SR, attack, release, 0) *
      Math.min(1, (1 - u) * (dur / Math.max(0.001, release)));
    put(i0 + k, s * a * gain, pan, wet);
  }
}

/** FM bell. */
function bell(
  t0: number,
  freq: number,
  level: number,
  decay: number,
  pan = 0,
  ratio = 2,
) {
  const i0 = Math.floor(t0 * SR);
  const n = Math.floor(decay * SR);
  const sendAmt = 0.85;
  for (let k = 0; k < n; k++) {
    const x = k / SR;
    const a = Math.min(1, x / 0.006) * Math.exp((-x / decay) * 5.2);
    const mod = Math.sin(TAU * freq * ratio * x) * freq * 0.9 * Math.exp(-x * 3);
    const s = Math.sin(TAU * freq * x + mod) * a * level;
    put(i0 + k, s, pan, sendAmt, 1);
  }
}

/** The pad: detuned triangles + sine sub, through a sweeping one-pole low pass. */
function pad(opts: {
  t0: number;
  t1: number;
  notes: number[];
  level: number;
}) {
  const { t0, t1, notes, level } = opts;
  const i0 = Math.floor(t0 * SR);
  const n = Math.floor((t1 - t0) * SR);
  const raw = new Float32Array(n);
  for (const [idx, f] of notes.entries()) {
    for (const detune of [-6, 6]) {
      const inc = (TAU * f * Math.pow(2, detune / 1200)) / SR;
      let phase = rnd() * TAU;
      for (let k = 0; k < n; k++) {
        raw[k] += (2 / Math.PI) * Math.asin(Math.sin(phase)) * (0.5 / (1 + idx * 0.6));
        phase += inc;
      }
    }
  }
  // the filter opens as the swell builds
  let lp = 0;
  const gainEnv = (x: number) => {
    if (x < 3.3) return 0;
    if (x < 8.85) return 0.35 + 0.5 * ((x - 3.3) / 5.55);
    if (x < 9.2) return 0.85 + 0.15 * ((x - 8.85) / 0.35);
    if (x < 10.3) return 1 - 0.4 * ((x - 9.2) / 1.1);
    return 0.6 * Math.max(0, 1 - (x - 10.3) / 2.2);
  };
  for (let k = 0; k < n; k++) {
    const x = t0 + k / SR;
    const cutoff =
      x < 8.9 ? 420 + (1280 * (x - 3.3)) / 5.6 : x < 9.2 ? 1700 + 900 * (x - 8.9) / 0.3 : 2600 - 1200 * Math.min(1, (x - 9.2) / 2.2);
    const a = 1 - Math.exp((-TAU * Math.max(120, cutoff)) / SR);
    lp += (raw[k] - lp) * a;
    const fadeOut = x > 10.2 ? Math.max(0, 1 - (x - 10.2) / 1.7) : 1;
    put(i0 + k, lp * gainEnv(x) * level * fadeOut, 0, 0.55);
  }
}

/* ------------------------------------------------------------- the cues */

// 1 · room tone and sub rumble
voice({ t0: 0, dur: 12.4, f0: 36, type: "sine", attack: 1.6, gain: 0.13, wet: 0.15 });
voice({ t0: 0, dur: 12.2, f0: 54.5, type: "sine", attack: 2.2, gain: 0.05, wet: 0.15 });
noiseBand({
  t0: 0,
  dur: 4.8,
  f0: 160,
  f1: 620,
  mode: "low",
  q: 0.9,
  gain: 0.32,
  attack: 1.8,
  release: 1.4,
  wet: 0.4,
});
// a second air layer that returns for the reveal
noiseBand({
  t0: 6.4,
  dur: 5.2,
  f0: 300,
  f1: 900,
  mode: "low",
  q: 0.8,
  gain: 0.22,
  attack: 2.2,
  release: 2.2,
  wet: 0.5,
});

// 2 · shimmer
[1568, 1975, 2349, 3136].forEach((f, i) => {
  voice({
    t0: 0.6 + i * 0.2,
    dur: 11.6 - i * 0.2,
    f0: f,
    type: "sine",
    attack: 1.8,
    gain: 0.05 / (1 + i * 0.45),
    pan: i % 2 ? 0.35 : -0.35,
    wet: 0.75,
    vibrato: 0.0016,
    vibratoRate: 0.7 + i * 0.31,
  });
});

// the molten sweep
noiseBand({
  t0: 2.0,
  dur: 1.7,
  f0: 420,
  f1: 4200,
  q: 3.2,
  gain: 0.42,
  attack: 0.22,
  release: 0.5,
  wet: 0.6,
});

// sparks along the trace
const pentatonic = [880, 987, 1174, 1318, 1568, 1975, 2349, 2637];
for (let i = 0; i < 26; i++) {
  bell(
    2.35 + i * 0.062 + rnd() * 0.03,
    pentatonic[Math.floor(rnd() * pentatonic.length)] * (rnd() > 0.75 ? 0.5 : 1),
    0.05 + rnd() * 0.03,
    0.5 + rnd() * 0.7,
    rnd() * 1.6 - 0.8,
    1.5 + rnd(),
  );
}

// the monogram
bell(4.42, 587, 0.2, 2.6, -0.05, 2);
bell(4.46, 880, 0.13, 2.4, 0.12, 2);
bell(4.52, 1174, 0.08, 2.2, -0.16, 2);

// one chime per leaf
for (let i = 0; i < 14; i++) {
  bell(
    4.7 + i * 0.078 + 0.05,
    1046 * Math.pow(2, (i % 5) / 12),
    0.05,
    0.9,
    i % 2 ? 0.32 : -0.32,
    2.4,
  );
}

// the star
bell(6.28, 3136, 0.1, 1.5, 0.15, 2);
bell(6.3, 2349, 0.075, 1.2, -0.2, 2.4);

// wordmark
const wordNotes = [784, 880, 1046, 1174, 1318, 1568];
wordNotes.forEach((f, i) => {
  bell(7.0 + i * 0.1, f, 0.045, 0.85, -0.5 + i * 0.2, 2);
  bell(7.62 + i * 0.085, f * 0.75, 0.038, 0.8, 0.45 - i * 0.18, 2);
});

// the sheen
[1568, 1975, 2349, 3136, 2637].forEach((f, i) => {
  bell(8.5 + i * 0.11, f, 0.035, 0.7, i % 2 ? 0.4 : -0.4, 1.5);
});

// 3 · the swell
pad({ t0: 3.3, t1: 12.4, notes: [73.42, 110, 146.83, 220, 293.66, 370, 440], level: 0.042 });
noiseBand({
  t0: 7.6,
  dur: 1.8,
  f0: 300,
  f1: 2600,
  mode: "high",
  q: 0.7,
  gain: 0.13,
  attack: 1.2,
  release: 0.35,
  wet: 0.6,
});

// 4 · the hit
voice({ t0: 9.0, dur: 2.0, f0: 64, f1: 28, type: "sine", attack: 0.012, gain: 0.5, wet: 0.55 });
noiseBand({
  t0: 9.0,
  dur: 0.9,
  f0: 1400,
  f1: 180,
  mode: "low",
  q: 1.1,
  gain: 0.6,
  attack: 0.005,
  release: 0.8,
  wet: 0.6,
});
[587.33, 880, 1174.66, 1479.98].forEach((f, i) => {
  voice({
    t0: 9.02,
    dur: 2.6,
    f0: f,
    type: "sine",
    attack: 0.1,
    gain: 0.075 / (1 + i * 0.5),
    pan: i % 2 ? 0.3 : -0.3,
    wet: 0.8,
  });
});

// 5 · the lingering
bell(9.95, 587.33, 0.1, 2.0, 0, 2);
bell(10.08, 880, 0.065, 1.8, 0.22, 2);
bell(10.62, 1318.5, 0.055, 1.3, -0.25, 2);

/* --------------------------------------------------------- the hall ------ */

function reverb(input: Float32Array, combDelays: number[], allpass: number[], feedback: number) {
  const out = new Float32Array(N);
  const damp = 0.32;
  const combs = combDelays.map((d) => ({
    buf: new Float32Array(Math.floor((d / 1000) * SR)),
    idx: 0,
    store: 0,
  }));
  const aps = allpass.map((d) => ({
    buf: new Float32Array(Math.floor((d / 1000) * SR)),
    idx: 0,
  }));
  for (let i = 0; i < N; i++) {
    let sum = 0;
    for (const c of combs) {
      const y = c.buf[c.idx];
      c.store = y * (1 - damp) + c.store * damp;
      c.buf[c.idx] = input[i] + c.store * feedback;
      c.idx = (c.idx + 1) % c.buf.length;
      sum += y;
    }
    sum /= combs.length;
    for (const a of aps) {
      const y = a.buf[a.idx];
      const x = sum + y * 0.5;
      a.buf[a.idx] = x;
      a.idx = (a.idx + 1) % a.buf.length;
      sum = y - x * 0.5;
    }
    out[i] = sum;
  }
  return out;
}

const wetL = reverb(send.l, [29.7, 37.1, 41.1, 43.7], [5.0, 1.7], 0.86);
const wetR = reverb(send.r, [31.3, 34.9, 39.7, 45.1], [5.3, 1.9], 0.86);

const outL = new Float32Array(N);
const outR = new Float32Array(N);
let peak = 0;
for (let i = 0; i < N; i++) {
  const fade = i < SR * 0.05 ? i / (SR * 0.05) : 1;
  const tail = i > SR * 11.2 ? Math.max(0, 1 - (i - SR * 11.2) / (SR * 0.78)) : 1;
  outL[i] = (dry.l[i] + wetL[i] * 0.9) * fade * tail;
  outR[i] = (dry.r[i] + wetR[i] * 0.9) * fade * tail;
  peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
}

const drive = 1.35;
const norm = Math.min(1 / peak, 24);
for (let i = 0; i < N; i++) {
  outL[i] = Math.tanh(outL[i] * norm * drive) * 0.92;
  outR[i] = Math.tanh(outR[i] * norm * drive) * 0.92;
}

/* ------------------------------------------------------------- the WAV --- */

const dataBytes = N * 2 * 3;
const wav = Buffer.alloc(44 + dataBytes);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + dataBytes, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 6, 28);
wav.writeUInt16LE(6, 32);
wav.writeUInt16LE(24, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataBytes, 40);

let o = 44;
const to24 = (v: number) => Math.round(Math.max(-1, Math.min(1, v)) * 8388607);
for (let i = 0; i < N; i++) {
  for (const ch of [outL, outR]) {
    const v = to24(ch[i]);
    wav[o++] = v & 0xff;
    wav[o++] = (v >> 8) & 0xff;
    wav[o++] = (v >> 16) & 0xff;
  }
}

await fs.mkdir(".preview", { recursive: true });
await fs.writeFile(".preview/score.wav", wav);

const block = Math.floor(SR * 0.5);
const report: string[] = [];
for (let b = 0; b < N; b += block) {
  let sum = 0;
  for (let i = b; i < Math.min(b + block, N); i++) sum += outL[i] * outL[i];
  const db = 10 * Math.log10(sum / block + 1e-12);
  report.push(`${(b / SR).toFixed(1)}s ${db.toFixed(0)}`);
}
console.log("peak before norm", peak.toFixed(3), "norm", norm.toFixed(2));
console.log(report.join("  "));
console.log("wrote .preview/score.wav", (wav.length / 1e6).toFixed(1), "MB");
