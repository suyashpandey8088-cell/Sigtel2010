import type { CSSProperties } from "react";
import { milestones } from "@/lib/academy/data";

const SYMBOLS = [
  { glyph: "∑", left: "12%", top: "18%", size: "3.4rem", depth: 60 },
  { glyph: "π", left: "78%", top: "12%", size: "2.6rem", depth: 120 },
  { glyph: "Ω", left: "86%", top: "62%", size: "3rem", depth: 40 },
  { glyph: "✦", left: "6%", top: "70%", size: "2rem", depth: 180 },
  { glyph: "∫", left: "46%", top: "84%", size: "3.6rem", depth: 90 },
  { glyph: "√", left: "66%", top: "40%", size: "2.2rem", depth: 150 },
];

/**
 * §4 — The Journey of Learning. A five-step flight of stairs in real 3D space,
 * lifted by the scroll while the milestones beside it light in turn.
 */
export function Journey() {
  return (
    <section
      className="ac-scene ac-journey"
      data-theme="dark"
      id="ac-journey"
      data-scene="journey"
      aria-labelledby="ac-journey-title"
    >
      <div className="ac-stage ac-journey__stage">
        <div className="ac-journey__title" data-ac="journey-title">
          <p className="ac-eyebrow">§04 — The climb</p>
          <h2 id="ac-journey-title">The journey of learning</h2>
        </div>

        <div className="ac-journey__left">
          <div className="ac-journey__glow" aria-hidden="true" />
          {SYMBOLS.map((s) => (
            <span
              key={s.glyph}
              className="ac-float-sym"
              data-ac="float"
              aria-hidden="true"
              data-depth={s.depth}
              style={{
                left: s.left,
                top: s.top,
                fontSize: s.size,
              }}
            >
              {s.glyph}
            </span>
          ))}

          <div className="ac-journey__world" data-ac="stairs">
            {milestones.map((m, i) => (
              <div
                key={m.index}
                className="ac-step"
                data-ac="step"
                style={{ "--i": i } as CSSProperties}
              >
                <span className="ac-step__num">{m.index}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ac-journey__right">
          {milestones.map((m) => (
            <article className="ac-mile" data-ac="mile" key={m.index}>
              <span className="ac-mile__num">{m.index}</span>
              <div>
                <h3 className="ac-mile__title">{m.title}</h3>
                <p className="ac-mile__copy">{m.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
