/**
 * "The Rise of Excellence" — original score, synthesised.
 *
 * Written against the plain Web Audio API so the same score plays live in the
 * browser (AudioContext) and renders offline for the master film
 * (OfflineAudioContext). No samples: everything is generated here.
 *
 * Cue sheet
 *   0.0  deep room tone, sub rumble, the first shimmer
 *   2.0  molten gold sweep — bright noise arc
 *   2.3  metal being drawn — granular chimes along the trace
 *   3.3  fill — low swell rising
 *   4.3  monogram — silver bell, pad opens
 *   4.7  leaves — a spray of small gold chimes, one per leaf
 *   6.3  crest star — bright sparkle accent
 *   6.9  wordmark — warm sustained chord, chimes on each line
 *   8.5  sheen — glassy arpeggio
 *   9.0  impact — restrained low hit, everything blooms
 *   9.5  tail — the chord resolves and lingers to the end
 */
export const SCORE_DURATION = 12.2;

type Ctx = BaseAudioContext;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

function noiseBuffer(ctx: Ctx, seconds: number, seed = 1) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 2147483648 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = rand();
      last = last * 0.86 + white * 0.14; // gently pinked
      data[i] = last;
    }
  }
  return buffer;
}

/** A long, smooth hall — generated, so the score stays self-contained. */
function impulse(ctx: Ctx, seconds = 3.4, decay = 0.9) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
  let s = 7;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 1073741824 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const p = i / len;
      // early reflections then a smooth exponential tail
      const early = i < ctx.sampleRate * 0.06 ? 1 : 0.35;
      data[i] = rand() * Math.pow(1 - p, 2.2) * decay * early;
    }
  }
  return buffer;
}

export function buildScore(
  ctx: Ctx,
  destination: AudioNode,
  startAt = 0,
): { stop: (when: number) => void } {
  const t = (x: number) => startAt + x;
  const nodes: AudioScheduledSourceNode[] = [];

  /* ------------------------------------------------------------- the hall */
  const master = ctx.createGain();
  master.gain.value = 0.82;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 6;
  limiter.ratio.value = 3.4;
  limiter.attack.value = 0.004;
  limiter.release.value = 0.25;
  const fade = ctx.createGain();
  fade.gain.setValueAtTime(1, t(0));
  fade.gain.setValueAtTime(1, t(11.15));
  fade.gain.linearRampToValueAtTime(0, t(11.98));
  master.connect(fade);
  fade.connect(limiter);
  limiter.connect(destination);

  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(ctx, 3.6, 0.85);
  const wet = ctx.createGain();
  wet.gain.value = 0.62;
  reverb.connect(wet);
  wet.connect(master);

  const send = ctx.createGain();
  send.gain.value = 0.85;
  send.connect(reverb);

  const noise = noiseBuffer(ctx, 4, 3);

  const track = <T extends AudioScheduledSourceNode>(node: T) => {
    nodes.push(node);
    return node;
  };

  const pan = (value: number) => {
    const p = ctx.createStereoPanner();
    p.pan.value = clamp(value, -1, 1);
    return p;
  };

  /* --------------------------------------------------- 1 · the dark room */
  {
    // sub rumble: two nearly-tuned sines, slowly breathing
    [36, 54.5].forEach((f, i) => {
      const osc = track(ctx.createOscillator());
      osc.type = "sine";
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t(0));
      g.gain.linearRampToValueAtTime(i === 0 ? 0.34 : 0.12, t(1.5));
      g.gain.linearRampToValueAtTime(i === 0 ? 0.3 : 0.1, t(3.2));
      g.gain.linearRampToValueAtTime(0.02, t(4.6));
      g.gain.linearRampToValueAtTime(0.16, t(9.1));
      g.gain.exponentialRampToValueAtTime(0.0001, t(12.3));
      osc.connect(g);
      g.connect(master);
      osc.start(t(0));
      osc.stop(t(12.5));
    });

    // air: filtered noise rising out of silence
    const src = track(ctx.createBufferSource());
    src.buffer = noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(180, t(0));
    lp.frequency.linearRampToValueAtTime(620, t(2.4));
    lp.frequency.linearRampToValueAtTime(300, t(9.0));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t(0));
    g.gain.linearRampToValueAtTime(0.16, t(1.8));
    g.gain.linearRampToValueAtTime(0.1, t(6.0));
    g.gain.linearRampToValueAtTime(0.2, t(9.05));
    g.gain.exponentialRampToValueAtTime(0.0001, t(12.4));
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    g.connect(send);
    src.start(t(0));
    src.stop(t(12.5));
  }

  /* ------------------------------------------------ 2 · the golden light */
  {
    // a slow, high shimmer that hangs in the air
    const shimmerNotes = [1568, 1975, 2349, 3136];
    shimmerNotes.forEach((f, i) => {
      const osc = track(ctx.createOscillator());
      osc.type = "sine";
      osc.frequency.value = f;
      const trem = ctx.createOscillator();
      trem.frequency.value = 0.7 + i * 0.31;
      trem.type = "sine";
      const tremGain = ctx.createGain();
      tremGain.gain.value = f * 0.0016;
      trem.connect(tremGain);
      tremGain.connect(osc.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t(0.6 + i * 0.2));
      g.gain.linearRampToValueAtTime(0.026 / (1 + i * 0.4), t(2.4 + i * 0.2));
      g.gain.linearRampToValueAtTime(0.02 / (1 + i * 0.4), t(8.4));
      g.gain.exponentialRampToValueAtTime(0.0001, t(12.2));
      osc.connect(g);
      const p = pan(i % 2 ? 0.35 : -0.35);
      g.connect(p);
      p.connect(master);
      p.connect(send);
      osc.start(t(0.6));
      osc.stop(t(12.5));
      trem.start(t(0.6));
      trem.stop(t(12.5));
      nodes.push(trem);
    });

    // the sweep itself: a band of noise arcing upward
    const src = track(ctx.createBufferSource());
    src.buffer = noiseBuffer(ctx, 4, 11);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(420, t(2.0));
    bp.frequency.exponentialRampToValueAtTime(4200, t(2.55));
    bp.frequency.exponentialRampToValueAtTime(900, t(3.6));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t(2.0));
    g.gain.linearRampToValueAtTime(0.16, t(2.28));
    g.gain.linearRampToValueAtTime(0.05, t(2.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t(3.7));
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    g.connect(send);
    src.start(t(2.0));
    src.stop(t(3.8));
  }

  /* ------------------------------------------------------------ chimes */
  const bell = (
    at: number,
    freq: number,
    level: number,
    decay: number,
    spread: number,
    ratio = 2.01,
  ) => {
    const osc = track(ctx.createOscillator());
    osc.type = "sine";
    osc.frequency.value = freq;
    const mod = track(ctx.createOscillator());
    mod.type = "sine";
    mod.frequency.value = freq * ratio;
    const modGain = ctx.createGain();
    modGain.gain.value = freq * 0.9;
    mod.connect(modGain);
    modGain.connect(osc.frequency);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t(at));
    g.gain.linearRampToValueAtTime(level, t(at) + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t(at) + decay);

    const p = pan(spread);
    osc.connect(g);
    g.connect(p);
    p.connect(master);
    p.connect(send);

    osc.start(t(at));
    osc.stop(t(at) + decay + 0.05);
    mod.start(t(at));
    mod.stop(t(at) + decay + 0.05);
  };

  // metal being drawn along the shield — small sparks of pitch
  const pentatonic = [880, 987, 1174, 1318, 1568, 1975, 2349, 2637];
  let seed = 20101;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 26; i++) {
    const at = 2.35 + i * 0.062 + rnd() * 0.03;
    bell(
      at,
      pentatonic[Math.floor(rnd() * pentatonic.length)] * (rnd() > 0.75 ? 0.5 : 1),
      0.018 + rnd() * 0.016,
      0.5 + rnd() * 0.7,
      rnd() * 1.6 - 0.8,
      1.5 + rnd(),
    );
  }

  // the monogram
  bell(4.42, 587, 0.1, 2.6, -0.05, 2.0);
  bell(4.46, 880, 0.06, 2.4, 0.12, 2.0);
  bell(4.52, 1174, 0.035, 2.2, -0.16, 2.0);

  // one chime per leaf, rising through the wreath
  for (let i = 0; i < 14; i++) {
    bell(
      4.7 + i * 0.078 + 0.05,
      1046 * Math.pow(2, (i % 5) / 12),
      0.022,
      0.9,
      i % 2 ? 0.32 : -0.32,
      2.4,
    );
  }

  // the crest star
  bell(6.28, 3136, 0.055, 1.5, 0.15, 1.99);
  bell(6.3, 2349, 0.04, 1.2, -0.2, 2.4);

  // wordmark, left to right
  const wordNotes = [784, 880, 1046, 1174, 1318, 1568];
  wordNotes.forEach((f, i) => {
    bell(7.0 + i * 0.1, f, 0.021, 0.85, -0.5 + i * 0.2, 2.0);
    bell(7.62 + i * 0.085, f * 0.75, 0.018, 0.8, 0.45 - i * 0.18, 2.0);
  });

  // the sheen
  [1568, 1975, 2349, 3136, 2637].forEach((f, i) => {
    bell(8.5 + i * 0.11, f, 0.016, 0.7, i % 2 ? 0.4 : -0.4, 1.5);
  });

  /* ------------------------------------------------------ 3 · the swell */
  {
    // a string-like pad: detuned saws, gently filtered, rising to the reveal
    const chord = [73.42, 110, 146.83, 220, 293.66, 370, 440];
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, t(3.3));
    padGain.gain.linearRampToValueAtTime(0.07, t(6.6));
    padGain.gain.linearRampToValueAtTime(0.16, t(8.85));
    padGain.gain.linearRampToValueAtTime(0.2, t(9.15));
    padGain.gain.linearRampToValueAtTime(0.14, t(10.2));
    padGain.gain.exponentialRampToValueAtTime(0.0001, t(12.5));

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(420, t(3.3));
    lp.frequency.linearRampToValueAtTime(1700, t(8.9));
    lp.frequency.linearRampToValueAtTime(2600, t(9.2));
    lp.frequency.linearRampToValueAtTime(1200, t(11.4));
    padGain.connect(lp);
    lp.connect(master);
    lp.connect(send);

    chord.forEach((f, i) => {
      [-6, 6].forEach((cents) => {
        const osc = track(ctx.createOscillator());
        osc.type = i > 3 ? "triangle" : "sawtooth";
        osc.frequency.value = f;
        osc.detune.value = cents + (rnd() - 0.5) * 4;
        const g = ctx.createGain();
        g.gain.value = 0.5 / (1 + i * 0.55);
        const p = pan(((i % 3) - 1) * 0.42);
        osc.connect(g);
        g.connect(p);
        p.connect(padGain);
        osc.start(t(3.3));
        osc.stop(t(12.55));
      });
    });

    // air movement ahead of the impact
    const src = track(ctx.createBufferSource());
    src.buffer = noiseBuffer(ctx, 6, 23);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(300, t(7.6));
    hp.frequency.linearRampToValueAtTime(2600, t(9.0));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t(7.6));
    g.gain.linearRampToValueAtTime(0.1, t(8.9));
    g.gain.linearRampToValueAtTime(0.0001, t(9.35));
    src.connect(hp);
    hp.connect(g);
    g.connect(master);
    g.connect(send);
    src.start(t(7.6));
    src.stop(t(9.4));
  }

  /* ------------------------------------------------------- 4 · the hit */
  {
    const osc = track(ctx.createOscillator());
    osc.type = "sine";
    osc.frequency.setValueAtTime(64, t(9.0));
    osc.frequency.exponentialRampToValueAtTime(28, t(9.9));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t(9.0));
    g.gain.linearRampToValueAtTime(0.85, t(9.02));
    g.gain.exponentialRampToValueAtTime(0.0001, t(11.0));
    osc.connect(g);
    g.connect(master);
    g.connect(send);
    osc.start(t(9.0));
    osc.stop(t(11.1));

    const hit = track(ctx.createBufferSource());
    hit.buffer = noiseBuffer(ctx, 1.2, 41);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1400, t(9.0));
    lp.frequency.exponentialRampToValueAtTime(180, t(9.6));
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.28, t(9.0));
    hg.gain.exponentialRampToValueAtTime(0.0001, t(9.9));
    hit.connect(lp);
    lp.connect(hg);
    hg.connect(master);
    hg.connect(send);
    hit.start(t(9.0));
    hit.stop(t(9.9));

    // the bloom: a bright chord that rings out
    [587.33, 880, 1174.66, 1479.98].forEach((f, i) => {
      const o = track(ctx.createOscillator());
      o.type = "sine";
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, t(9.02));
      og.gain.linearRampToValueAtTime(0.05 / (1 + i * 0.5), t(9.12));
      og.gain.exponentialRampToValueAtTime(0.0001, t(11.7));
      const p = pan(i % 2 ? 0.3 : -0.3);
      o.connect(og);
      og.connect(p);
      p.connect(master);
      p.connect(send);
      o.start(t(9.02));
      o.stop(t(12.4));
    });
  }

  /* -------------------------------------------------- 5 · the lingering */
  bell(9.95, 587.33, 0.055, 2.0, 0.0, 2.0);
  bell(10.08, 880, 0.035, 1.8, 0.22, 2.0);
  bell(10.62, 1318.5, 0.03, 1.3, -0.25, 2.0);

  return {
    stop(when: number) {
      for (const node of nodes) {
        try {
          node.stop(when);
        } catch {
          /* already stopped */
        }
      }
    },
  };
}
