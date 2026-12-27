import type { CSSProperties } from "react";

const WORDS = ["Discover.", "Learn.", "Evolve.", "Conquer."];

/**
 * §6 — The Power of Potential. Four words at the scale of a building, arriving
 * one at a time over a flooded crimson field.
 */
export function Potential() {
  return (
    <section
      className="ac-scene ac-potential"
      data-theme="dark"
      id="ac-potential"
      data-scene="potential"
      aria-labelledby="ac-potential-title"
    >
      <div className="ac-stage ac-potential__stage">
        <div className="ac-potential__panel" data-ac="potential-panel" aria-hidden="true" />

        <div className="ac-potential__ghost" aria-hidden="true">
          <span data-ac="potential-ghost">Victory</span>
        </div>

        <p className="ac-potential__index">
          §06 — <span data-ac="potential-index">01 / 04</span>
        </p>

        <h2 id="ac-potential-title" className="ac-potential__words" data-ac="potential-words">
          <span className="sr-only">Discover. Learn. Evolve. Conquer.</span>
          {WORDS.map((word, i) => (
            <span
              className="ac-potential__word"
              aria-hidden="true"
              key={word}
              data-ac="word"
              style={{ "--i": i } as CSSProperties}
            >
              {word}
            </span>
          ))}
        </h2>

        <p className="ac-potential__aside" data-ac="potential-aside">
          Four verbs, in order. Nothing here is a shortcut: potential is what remains
          after the practice.
        </p>
      </div>
    </section>
  );
}
