import { MaskedLine } from "../split-text";

/**
 * The film opens the experience full-bleed, then retreats into a letterboxed
 * plate as the page starts to move. Nothing here is pinned: the scene is three
 * screens tall and the stage is sticky, so the video shrinks in place while the
 * ivory world rises underneath it.
 */
export function Intro() {
  return (
    <section className="ac-scene ac-intro" id="ac-intro" data-scene="intro" aria-label="The film">
      <div className="ac-stage ac-intro__stage">
        <div className="ac-intro__frame" data-ac="intro-frame">
          <div className="ac-intro__media" data-ac="intro-media">
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/brand/film/final-frame-4k.jpg"
              aria-label="The Rise of Excellence — the academy film, muted"
            >
              <source src="/brand/film/victory-always-academy-1080p.mp4" type="video/mp4" />
            </video>
            <div className="ac-intro__scrim" />
          </div>

          <div className="ac-intro__copy" data-ac="intro-copy">
            <MaskedLine
              as="h2"
              text="The Rise of Excellence"
              className="ac-split"
            />
            <p>
              A mark, a name, and the standard they stand for — eleven seconds on what
              victory always means here.
            </p>
          </div>
        </div>

        <div className="ac-intro__meta">
          <span>Victory Always Academy · Navi Mumbai</span>
          <span className="ac-scrollcue">
            Scroll
            <i aria-hidden="true" />
          </span>
        </div>
      </div>
    </section>
  );
}
