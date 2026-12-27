const WORDS = [
  "We",
  "teach",
  "the",
  "subject,",
  "and",
  "we",
  "teach",
  "the",
  "person",
  "who",
  "is",
  "learning",
  "it.",
];

/**
 * The first un-pinned breath: a sticky column of type on the left, a slowly
 * lighting sentence on the right, and two photographs that arrive through a
 * vertical clip and drift against the scroll.
 */
export function Manifesto() {
  return (
    <section
      className="ac-manifesto"
      id="ac-manifesto"
      data-scene="manifesto"
      data-theme="light"
      aria-labelledby="ac-manifesto-title"
    >
      <div className="ac-manifesto__grid">
        <div className="ac-manifesto__left">
          <p className="ac-eyebrow">Manifesto</p>
          <h2 className="ac-manifesto__title" id="ac-manifesto-title">
            <span>The school</span>
            <span>behind the</span>
            <span>standard.</span>
          </h2>
          <figure className="ac-figure ac-figure--tall" data-ac="figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/academy/portrait-student.jpg"
              alt="A student holding books beside an arched window"
              loading="lazy"
            />
            <figcaption>Illustrative image</figcaption>
          </figure>
        </div>

        <div className="ac-manifesto__body">
          <p className="ac-manifesto__lede" data-ac="lede">
            Victory is not a trophy we hand over at the end of a year. It is the habit
            of <em>showing up</em>, prepared, on an ordinary Tuesday.
          </p>

          <p className="ac-manifesto__words" data-ac="words" aria-label={WORDS.join(" ")}>
            {WORDS.map((word, i) => (
              <span key={`${word}-${i}`} aria-hidden="true">
                {word}
              </span>
            ))}
          </p>

          <div className="ac-manifesto__cols">
            <p>
              Our classrooms are built around a single question: what would this
              student do if nobody were watching? Character is the curriculum. The
              syllabus is how we rehearse it.
            </p>
            <p>
              Every discipline is taught as a way of thinking rather than a body of
              facts — a method you can carry out of the examination hall and into a
              laboratory, a studio, a boardroom or a workshop.
            </p>
          </div>

          <figure className="ac-figure ac-figure--wide" data-ac="figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/academy/library-hall.jpg"
              alt="The collegiate reading room in late-afternoon light"
              loading="lazy"
            />
            <figcaption>Illustrative image</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
