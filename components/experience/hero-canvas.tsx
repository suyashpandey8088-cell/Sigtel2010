"use client";

import { useEffect, useRef } from "react";

type Pulse = { p: number; speed: number; track: number; tone: number };

/**
 * A generative night railway: two tracks running to a vanishing point, signal
 * lamps in the distance and light pulses travelling toward the viewer. Drawn in
 * 2D canvas so it stays light on the main thread and needs no WebGL context.
 */
export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let visible = true;
    let last = performance.now();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const pulses: Pulse[] = Array.from({ length: 9 }, (_, i) => ({
      p: (i + 0.3) / 9,
      speed: 0.024 + (i % 4) * 0.008,
      track: i % 2 === 0 ? -1 : 1,
      tone: i % 3,
    }));

    const dust = Array.from({ length: 46 }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      y: ((i * 61) % 100) / 100,
      r: 0.4 + ((i * 13) % 10) / 12,
      v: 0.004 + ((i * 7) % 10) / 2200,
      a: 0.08 + ((i * 17) % 20) / 120,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const onPointer = (event: MouseEvent) => {
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onPointer, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const tone = (t: number): [string, string] => {
      if (t === 0) return ["124,255,178", "124,255,178"];
      if (t === 1) return ["255,179,71", "255,179,71"];
      return ["237,233,224", "124,255,178"];
    };

    const draw = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const horizon = height * 0.545;
      const vpx = width * 0.5 + pointer.x * 26;
      const vpy = horizon + pointer.y * 12;
      const bottom = height * 1.04;
      const spread = width * 0.245;
      const railGap = width * 0.052;
      const maxGap = bottom - vpy;

      // atmospheric band at the horizon
      const haze = ctx.createLinearGradient(0, horizon - height * 0.18, 0, horizon + height * 0.1);
      haze.addColorStop(0, "rgba(6,8,10,0)");
      haze.addColorStop(0.55, "rgba(124,255,178,0.05)");
      haze.addColorStop(0.8, "rgba(6,8,10,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      // dust
      ctx.save();
      ctx.fillStyle = "rgba(237,233,224,1)";
      dust.forEach((d) => {
        d.y -= d.v;
        if (d.y < -0.02) d.y = 1.02;
        const x = d.x * width + Math.sin((now / 3200 + d.y * 8) * Math.PI) * 8;
        ctx.globalAlpha = d.a * (0.4 + Math.sin(now / 1400 + d.x * 10) * 0.3);
        ctx.beginPath();
        ctx.arc(x, d.y * height, d.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // ground plane
      const ground = ctx.createLinearGradient(0, vpy, 0, height);
      ground.addColorStop(0, "rgba(9,14,14,0)");
      ground.addColorStop(0.35, "rgba(9,14,14,0.55)");
      ground.addColorStop(1, "rgba(4,6,7,0.9)");
      ctx.fillStyle = ground;
      ctx.fillRect(0, vpy, width, height - vpy);

      // sleepers
      const sleepers = 42;
      for (let i = 0; i < sleepers; i++) {
        const p = Math.pow((i + 1) / sleepers, 2.55);
        const y = vpy + maxGap * p;
        if (y > height * 1.06) continue;
        const half = railGap * p * 1.7 + 0.6;
        const alpha = 0.03 + p * 0.24;
        ctx.strokeStyle = `rgba(237,233,224,${alpha})`;
        ctx.lineWidth = 0.5 + p * 1.9;
        for (const track of [-1, 1]) {
          const cx = vpx + track * spread * p;
          ctx.beginPath();
          ctx.moveTo(cx - half, y);
          ctx.lineTo(cx + half, y);
          ctx.stroke();
        }
      }

      // rails — a soft wide pass and a crisp thin pass
      for (const track of [-1, 1]) {
        for (const side of [-1, 1]) {
          const gx = vpx + track * spread + side * railGap;
          const gradient = ctx.createLinearGradient(vpx, vpy, gx, bottom);
          gradient.addColorStop(0, "rgba(237,233,224,0)");
          gradient.addColorStop(0.35, track === 1 ? "rgba(124,255,178,0.16)" : "rgba(237,233,224,0.12)");
          gradient.addColorStop(1, track === 1 ? "rgba(124,255,178,0.5)" : "rgba(237,233,224,0.4)");

          ctx.strokeStyle = gradient;
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          ctx.moveTo(vpx, vpy);
          ctx.lineTo(gx, bottom);
          ctx.stroke();

          ctx.globalAlpha = 1;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(vpx, vpy);
          ctx.lineTo(gx, bottom);
          ctx.stroke();
        }
      }

      // platform / embankment edges
      for (const side of [-1, 1]) {
        const gx = vpx + side * width * 0.47;
        ctx.strokeStyle = "rgba(237,233,224,0.055)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vpx, vpy);
        ctx.lineTo(gx, bottom);
        ctx.stroke();
      }

      // distant signals
      const blink = (Math.sin(now / 900) + 1) / 2;
      const signals: Array<[number, number, string, number]> = [
        [-width * 0.115, vpy - 2, "255,92,77", 0.5 + blink * 0.5],
        [width * 0.145, vpy - 8, "124,255,178", 0.9],
        [width * 0.31, vpy - 16, "255,179,71", 0.35 + blink * 0.2],
      ];
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      signals.forEach(([sx, sy, rgb, alpha]) => {
        const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 16);
        halo.addColorStop(0, `rgba(${rgb},${0.9 * alpha})`);
        halo.addColorStop(0.35, `rgba(${rgb},${0.22 * alpha})`);
        halo.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${rgb},${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // travelling light pulses
      pulses.forEach((pulse) => {
        if (!reduced) pulse.p += (pulse.speed * dt) / 1000;
        if (pulse.p > 1.02) {
          pulse.p = -0.02;
          pulse.speed = 0.02 + Math.random() * 0.025;
        }
        const p = Math.pow(Math.max(0, pulse.p), 2.1);
        const y = vpy + maxGap * p;
        const x = vpx + pulse.track * spread * p;
        if (y < vpy) return;

        const [rgb] = tone(pulse.tone);
        const radius = 2 + p * 30;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.4);
        glow.addColorStop(0, `rgba(${rgb},${0.55 * (0.35 + p)})`);
        glow.addColorStop(0.3, `rgba(${rgb},${0.16 * (0.3 + p)})`);
        glow.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(237,233,224,${0.25 + p * 0.55})`;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.6, radius * 0.15), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // a distant train crossing the horizon
      const cycle = (now % 19000) / 19000;
      if (cycle < 0.42) {
        const t = cycle / 0.42;
        const x = vpx - width * 0.22 + t * width * 0.44;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const glow = ctx.createRadialGradient(x, vpy, 0, x, vpy, 26);
        glow.addColorStop(0, "rgba(255,179,71,0.22)");
        glow.addColorStop(1, "rgba(255,179,71,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, vpy, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      frame = requestAnimationFrame(draw);
    };

    if (reduced) {
      draw(performance.now());
      cancelAnimationFrame(frame);
    } else {
      frame = requestAnimationFrame(draw);
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else if (!reduced && visible) {
        last = performance.now();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      window.removeEventListener("mousemove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute inset-0 h-full w-full"
      style={{ opacity: 0.95 }}
    />
  );
}
