import type { CSSProperties } from "react";
import { wallItems } from "@/lib/academy/data";

/**
 * §7 — The Victory Wall. Eight photographs arrive from different depths and
 * settle into a collage, then the whole wall pushes forward until it fills the
 * frame. Illustrative imagery, not the academy's own archive.
 */
export function Wall() {
  return (
    <section
      className="ac-scene ac-wall"
      id="ac-wall"
      data-scene="wall"
      aria-labelledby="ac-wall-title"
    >
      <div className="ac-stage ac-wall__stage">
        <header className="ac-wall__head" data-ac="wall-head">
          <p className="ac-eyebrow">§07 — The wall</p>
          <h2 id="ac-wall-title">The victory wall</h2>
        </header>

        <div className="ac-collage" data-ac="collage">
          {wallItems.map((item, i) => (
            <figure
              className="ac-tile"
              data-ac="tile"
              key={item.src}
              style={
                {
                  gridColumn: item.col,
                  gridRow: item.row,
                  "--z": item.depth,
                  "--r": `${(i % 3) - 1}deg`,
                } as CSSProperties
              }
              data-cursor="view"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={item.alt} loading="lazy" />
              <figcaption className="ac-tile__meta">
                <strong>{item.title}</strong>
                <span>{item.label}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="ac-wall__count">Eight frames · one term</p>
      </div>
    </section>
  );
}
