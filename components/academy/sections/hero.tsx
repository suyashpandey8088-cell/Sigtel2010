import { SplitText } from "../split-text";
import { Emblem } from "../emblem";

/**
 * VICTORY — set at a size that outruns the viewport, letter by letter, over a
 * floating crest. The ivory field begins here.
 */
export function Hero() {
  return (
    <section className="ac-scene ac-hero" id="ac-hero" data-scene="hero" data-theme="light">
      <div className="ac-stage ac-hero__stage">
        <div className="ac-hero__halo" data-ac="hero-halo" aria-hidden="true" />

        <div className="ac-hero__emblem" data-ac="hero-emblem">
          <Emblem />
        </div>

        <div className="ac-ribbons" aria-hidden="true">
          <svg viewBox="0 0 620 420" fill="none" data-ac="ribbon">
            <defs>
              <linearGradient id="ac-rib-a" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#A61229" stopOpacity="0.95" />
                <stop offset="0.55" stopColor="#A61229" stopOpacity="0.5" />
                <stop offset="1" stopColor="#E4591F" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-60 330C90 140 250 400 400 220S600 40 700 170"
              stroke="url(#ac-rib-a)"
              strokeWidth="54"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M-60 330C90 140 250 400 400 220S600 40 700 170"
              stroke="#C9A35F"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.6"
            />
          </svg>
          <svg viewBox="0 0 620 420" fill="none" data-ac="ribbon">
            <defs>
              <linearGradient id="ac-rib-b" x1="1" y1="0" x2="0" y2="1">
                <stop stopColor="#6E0A17" stopOpacity="0.9" />
                <stop offset="0.6" stopColor="#A61229" stopOpacity="0.4" />
                <stop offset="1" stopColor="#A61229" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-40 120C120 300 280 40 430 250S640 380 720 260"
              stroke="url(#ac-rib-b)"
              strokeWidth="38"
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d="M-40 120C120 300 280 40 430 250S640 380 720 260"
              stroke="#A61229"
              strokeWidth="0.9"
              opacity="0.35"
            />
          </svg>
        </div>

        <p className="ac-eyebrow ac-hero__kicker" data-ac="hero-kicker">
          The academy — a school for the mindset
        </p>

        <div className="ac-hero__inner" data-ac="hero-inner">
          <h1 className="ac-hero__title" data-ac="hero-title">
            <SplitText text="Victory" />
          </h1>

          <h2 className="ac-hero__line" data-ac="hero-line">
            Is not a destination.
            <br />
            It&rsquo;s a <em>mindset.</em>
          </h2>

          <p className="ac-hero__sub" data-ac="hero-sub">
            A school built on the belief that how you learn is how you live — and that
            both can be practised until they are instinct.
          </p>
        </div>

        <div className="ac-hero__foot" data-ac="hero-foot">
          <span>Since the first classroom</span>
          <span>Scroll to descend</span>
        </div>
      </div>
    </section>
  );
}
