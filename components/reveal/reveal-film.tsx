"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  createRevealScene,
  REVEAL_DURATION,
  type RevealManifest,
} from "@/lib/reveal/scene";
import { buildScore } from "@/lib/reveal/score";

type Manifest = RevealManifest & {
  atlas: { src: string; width: number; height: number };
  mark: { src: string; width: number; height: number };
};

const CHAPTERS = [
  { at: 0, label: "The darkness" },
  { at: 2.3, label: "The golden energy" },
  { at: 4.3, label: "The emblem" },
  { at: 6.9, label: "The name" },
  { at: 9, label: "The finale" },
];

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

export function RevealFilm() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ReturnType<typeof createRevealScene> | null>(null);
  const rafRef = useRef(0);
  const clock = useRef({ base: 0, started: 0, paused: true, at: 0 });
  const audio = useRef<{
    ctx: AudioContext;
    master: GainNode;
    state: "live" | "suspended";
  } | null>(null);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [time, setTime] = useState(0);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const currentTime = () => {
    const c = clock.current;
    if (c.paused) return c.at;
    return Math.min(REVEAL_DURATION, c.base + (performance.now() - c.started) / 1000);
  };

  /* -------------------------------------------------------------- assets */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const manifest: Manifest = await (
          await fetch("/brand/reveal/manifest.json", { cache: "force-cache" })
        ).json();
        const [atlas, rim, mark] = await Promise.all([
          loadImage(manifest.atlas.src),
          loadImage("/brand/reveal/rim.png"),
          loadImage(manifest.mark.src),
        ]);
        if (cancelled) return;
        sceneRef.current = createRevealScene(
          manifest,
          { atlas, rim, mark },
          {
            makeCanvas: (w, h) => {
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              return c;
            },
          },
        );
        setReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "The film failed to load.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* --------------------------------------------------------------- paint */
  const drawFrame = useCallback((t: number) => {
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    if (!canvas || !scene) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(rect.width * dpr));
    const h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (ctx) scene.draw(ctx, t, w, h);
  }, []);

  const stopLoop = () => cancelAnimationFrame(rafRef.current);

  const loop = useCallback(() => {
    const t = currentTime();
    setTime(t);
    drawFrame(t);
    if (t >= REVEAL_DURATION) {
      clock.current.paused = true;
      clock.current.at = REVEAL_DURATION;
      setPlaying(false);
      return;
    }
    rafRef.current = requestAnimationFrame(loop);
  }, [drawFrame]);

  const startLoop = () => {
    stopLoop();
    rafRef.current = requestAnimationFrame(loop);
  };

  /* --------------------------------------------------------------- sound */
  const killAudio = useCallback(() => {
    const a = audio.current;
    audio.current = null;
    setSound(false);
    if (a) a.ctx.close().catch(() => {});
  }, []);

  const startSound = useCallback(() => {
    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return;
      if (audio.current) audio.current.ctx.close().catch(() => {});
      const ctx = new Ctor({ latencyHint: "playback" });
      const master = ctx.createGain();
      master.gain.value = 1;
      master.connect(ctx.destination);
      buildScore(ctx, master, ctx.currentTime + 0.08);
      audio.current = { ctx, master, state: "live" };
      setSound(true);
      void ctx.resume?.();
    } catch {
      // Audio is a courtesy: the film always plays, even if the browser refuses.
      audio.current = null;
      setSound(false);
    }
  }, []);

  const playFromStart = useCallback(
    (withSound: boolean) => {
      clock.current = { base: 0, started: performance.now(), paused: false, at: 0 };
      setTime(0);
      setPlaying(true);
      drawFrame(0);
      if (withSound) startSound();
      else killAudio();
      startLoop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drawFrame, killAudio, startSound],
  );

  const pause = useCallback(() => {
    clock.current.at = currentTime();
    clock.current.paused = true;
    setPlaying(false);
    stopLoop();
    const a = audio.current;
    if (a && a.state === "live") {
      a.ctx.suspend().catch(() => {});
      a.state = "suspended";
    }
  }, []);

  const resume = useCallback(() => {
    if (clock.current.at >= REVEAL_DURATION - 0.02) {
      playFromStart(false);
      return;
    }
    clock.current.base = clock.current.at;
    clock.current.started = performance.now();
    clock.current.paused = false;
    setPlaying(true);
    const a = audio.current;
    if (a && a.state === "suspended") {
      a.ctx.resume().catch(() => {});
      a.state = "live";
    }
    startLoop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loop]);

  const replay = useCallback(
    (withSound: boolean) => playFromStart(withSound),
    [playFromStart],
  );

  /* ---------------------------------------------------------- first play */
  useEffect(() => {
    if (!ready) return;
    if (reducedMotion) {
      drawFrame(REVEAL_DURATION);
      setTime(REVEAL_DURATION);
      clock.current.at = REVEAL_DURATION;
      return;
    }
    playFromStart(false);
    return stopLoop;
  }, [drawFrame, playFromStart, ready, reducedMotion]);

  useEffect(() => {
    const onResize = () => drawFrame(currentTime());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [drawFrame]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      audio.current?.ctx.close().catch(() => {});
    };
  }, []);

  /* ------------------------------------------------------------ shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (e.code === "Space") {
        e.preventDefault();
        if (playing) pause();
        else if (clock.current.at >= REVEAL_DURATION - 0.02 && !clock.current.paused) playFromStart(sound);
        else if (time >= REVEAL_DURATION - 0.02) replay(sound);
        else resume();
      } else if (k === "r") replay(sound);
      else if (k === "m") {
        if (audio.current) {
          audio.current.master.gain.value = audio.current.master.gain.value > 0 ? 0 : 1;
          setSound(audio.current.master.gain.value > 0);
        } else {
          playFromStart(true);
        }
      } else if (k === "f") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void stageRef.current?.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pause, playFromStart, playing, replay, resume, sound, time]);

  useEffect(() => {
    let id = 0;
    const show = () => {
      setChromeVisible(true);
      window.clearTimeout(id);
      id = window.setTimeout(() => setChromeVisible(false), 3400);
    };
    show();
    window.addEventListener("mousemove", show);
    window.addEventListener("touchstart", show, { passive: true });
    return () => {
      window.removeEventListener("mousemove", show);
      window.removeEventListener("touchstart", show);
      window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  /* --------------------------------------------------------------- tools */
  const scrub = (value: number) => {
    stopLoop();
    killAudio();
    clock.current = { base: value, started: performance.now(), paused: true, at: value };
    setTime(value);
    setPlaying(false);
    drawFrame(value);
  };

  const downloadStill = async () => {
    const scene = sceneRef.current;
    if (!scene) return;
    const canvas = document.createElement("canvas");
    canvas.width = 3840;
    canvas.height = 2160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    scene.draw(ctx, REVEAL_DURATION, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png"),
    );
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "victory-always-academy-final-frame-4k.png";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSound = () => {
    if (!audio.current) {
      playFromStart(true);
      return;
    }
    const on = audio.current.master.gain.value === 0;
    audio.current.master.gain.value = on ? 1 : 0;
    setSound(on);
  };

  const chapter = useMemo(() => {
    let current = CHAPTERS[0];
    for (const c of CHAPTERS) if (time + 0.001 >= c.at) current = c;
    return current;
  }, [time]);

  const progress = `${(time / REVEAL_DURATION) * 100}%`;

  return (
    <div className="reveal-root">
      <div
        ref={stageRef}
        className="reveal-stage"
        onDoubleClick={() => {
          if (document.fullscreenElement) void document.exitFullscreen();
          else void stageRef.current?.requestFullscreen?.();
        }}
      >
        <canvas
          ref={canvasRef}
          className="reveal-canvas"
          aria-label="Victory Always Academy — cinematic logo animation"
        />

        {!ready && !error && (
          <div className="reveal-loader">
            <span>Preparing the film</span>
          </div>
        )}
        {error && (
          <div className="reveal-loader">
            <span>{error}</span>
          </div>
        )}

        <div className={`reveal-chrome ${chromeVisible || !playing ? "is-visible" : ""}`}>
          <header className="reveal-head">
            <div className="reveal-brand">
              <span className="reveal-brand-mark" aria-hidden>
                VA
              </span>
              <span className="reveal-brand-text">
                Victory Always Academy
                <em>The Rise of Excellence</em>
              </span>
            </div>
            <div className="reveal-meta">
              <span>4K UHD</span>
              <span>16:9</span>
              <span>00:12</span>
              <a href="/brand/film/victory-always-academy-4k.mp4" download>
                Master file
              </a>
            </div>
          </header>

          <footer className="reveal-controls">
            <button
              type="button"
              className="reveal-btn reveal-btn-primary"
              onClick={() => {
                if (playing) pause();
                else if (time >= REVEAL_DURATION - 0.02) replay(sound);
                else resume();
              }}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
              <span>{playing ? "Pause" : "Play"}</span>
            </button>

            <button type="button" className="reveal-btn" onClick={() => replay(sound)}>
              <ReplayIcon />
              <span>Replay</span>
            </button>

            <button type="button" className="reveal-btn" onClick={toggleSound}>
              {sound ? <SoundOnIcon /> : <SoundOffIcon />}
              <span>{sound ? "Sound on" : "Sound off"}</span>
            </button>

            <div className="reveal-scrub">
              <input
                type="range"
                min={0}
                max={REVEAL_DURATION}
                step={0.01}
                value={time}
                onChange={(e) => scrub(Number(e.target.value))}
                aria-label="Scrub the film"
                style={{ "--p": progress } as CSSProperties}
              />
              <div className="reveal-marks" aria-hidden>
                {CHAPTERS.map((c) => (
                  <i key={c.at} style={{ left: `${(c.at / REVEAL_DURATION) * 100}%` }} />
                ))}
              </div>
            </div>

            <span className="reveal-chapter">{chapter.label}</span>

            <button type="button" className="reveal-btn" onClick={downloadStill}>
              <CameraIcon />
              <span>4K still</span>
            </button>

            <button
              type="button"
              className="reveal-btn"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else void stageRef.current?.requestFullscreen?.();
              }}
              aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
            >
              {isFullscreen ? <CollapseIcon /> : <ExpandIcon />}
            </button>
          </footer>
        </div>

        {!sound && ready && !playing && time < 0.05 && (
          <button type="button" className="reveal-sound-cta" onClick={() => playFromStart(true)}>
            Play with sound
          </button>
        )}
      </div>

      <p className="reveal-footnote">
        The shield, the laurel, the monogram and the lettering are the supplied
        artwork itself — assembled in motion, never redrawn. Original score
        synthesised for this film. Space to pause · R to replay · M for sound · F
        for full screen.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ icons */

const S = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none" } as const;

function PlayIcon() {
  return (
    <svg {...S} aria-hidden>
      <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg {...S} aria-hidden>
      <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" />
    </svg>
  );
}
function ReplayIcon() {
  return (
    <svg {...S} aria-hidden stroke="currentColor" strokeWidth="1.6">
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" strokeLinecap="round" />
      <path d="M4.2 4.5v4.2h4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function SoundOnIcon() {
  return (
    <svg {...S} aria-hidden stroke="currentColor" strokeWidth="1.5">
      <path d="M4 10v4h3l4 3.5v-11L7 10H4Z" strokeLinejoin="round" />
      <path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.5 7.5 0 0 1 0 10.4" strokeLinecap="round" />
    </svg>
  );
}
function SoundOffIcon() {
  return (
    <svg {...S} aria-hidden stroke="currentColor" strokeWidth="1.5">
      <path d="M4 10v4h3l4 3.5v-11L7 10H4Z" strokeLinejoin="round" />
      <path d="m15.5 10 4 4M19.5 10l-4 4" strokeLinecap="round" />
    </svg>
  );
}
function CameraIcon() {
  return (
    <svg {...S} aria-hidden stroke="currentColor" strokeWidth="1.5">
      <path d="M4 8.5h3l1.6-2h6.8L17 8.5h3v9H4v-9Z" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="3.1" />
    </svg>
  );
}
function ExpandIcon() {
  return (
    <svg {...S} aria-hidden stroke="currentColor" strokeWidth="1.6">
      <path d="M4 9V4h5M20 15v5h-5M20 9V4h-5M4 15v5h5" strokeLinecap="round" />
    </svg>
  );
}
function CollapseIcon() {
  return (
    <svg {...S} aria-hidden stroke="currentColor" strokeWidth="1.6">
      <path d="M9 4v5H4M15 20v-5h5M15 4v5h5M9 20v-5H4" strokeLinecap="round" />
    </svg>
  );
}
