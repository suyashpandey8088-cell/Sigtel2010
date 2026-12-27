/**
 * A quiet, optional score for the academy experience.
 *
 * There are no audio files: the ambience is synthesised from two detuned
 * drones, filtered air and occasional chimes that land when a chapter turns
 * over. Everything is started by an explicit gesture (the "sound" control) so
 * the page is silent by default, and nothing here runs when the visitor has
 * asked for reduced motion.
 */

type Ctx = AudioContext & { createGain: () => GainNode };

const CHIME_NOTES = [220, 246.94, 293.66, 329.63, 392, 440, 523.25, 587.33];

export class AcademyScore {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private started = false;
  private lastChapter = -1;
  muted = true;

  get running() {
    return this.started && !!this.ctx && this.ctx.state === "running";
  }

  /** Must be called from a user gesture. Safe to call repeatedly. */
  async start() {
    if (this.started) {
      await this.ctx?.resume();
      return;
    }
    const AC: typeof AudioContext | undefined =
      typeof window === "undefined"
        ? undefined
        : window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;

    const ctx = new AC() as Ctx;
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -22;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.4;
    master.connect(comp);
    comp.connect(ctx.destination);
    this.master = master;

    // --- drones ------------------------------------------------------------
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;
    filter.Q.value = 0.8;
    filter.connect(master);
    this.filter = filter;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.5;
    droneGain.connect(filter);
    this.droneGain = droneGain;

    const partials: Array<[number, OscillatorType, number]> = [
      [55, "sine", 0.34],
      [82.41, "sine", 0.2],
      [110, "triangle", 0.1],
      [164.81, "sine", 0.05],
    ];
    for (const [freq, type, level] of partials) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = level;
      // slow detune drift keeps it from sounding like a test tone
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.03 + Math.random() * 0.05;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = freq * 0.004;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      osc.connect(g);
      g.connect(droneGain);
      osc.start();
    }

    // --- air ---------------------------------------------------------------
    const seconds = 4;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 900;
    noiseFilter.Q.value = 0.5;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.09;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();

    this.started = true;
    await ctx.resume();

    // fade in
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(this.muted ? 0.0001 : 0.5, now + 2.4);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(muted ? 0.0001 : 0.5, now, 0.35);
    if (!muted) void this.ctx.resume();
  }

  /** Called on scroll: opens the filter as the journey deepens. */
  setProgress(p: number) {
    if (!this.ctx || !this.filter || !this.droneGain) return;
    const now = this.ctx.currentTime;
    this.filter.frequency.setTargetAtTime(260 + p * 1100, now, 0.4);
    this.droneGain.gain.setTargetAtTime(0.42 + p * 0.22, now, 0.6);
  }

  /** A soft bell when a chapter turns over. */
  chime(index: number) {
    if (!this.ctx || !this.master || this.muted) return;
    if (index === this.lastChapter) return;
    this.lastChapter = index;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const root = CHIME_NOTES[index % CHIME_NOTES.length];
    for (const mult of [1, 2.01, 3.02]) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = root * mult;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.1 / mult, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4 / Math.sqrt(mult));
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 3.6);
    }
  }

  dispose() {
    this.ctx?.close().catch(() => {});
    this.ctx = null;
    this.started = false;
  }
}

export const academyScore = new AcademyScore();
