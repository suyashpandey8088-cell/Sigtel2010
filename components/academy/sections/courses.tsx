import type { CSSProperties } from "react";
import { courses } from "@/lib/academy/data";

/**
 * §5 — Courses in Motion. Vertical scroll becomes horizontal travel: five
 * cards, each with its own tone, sliding through a shallow 3D turn.
 */
export function Courses() {
  return (
    <section
      className="ac-scene ac-courses"
      data-theme="dark"
      id="ac-courses"
      data-scene="courses"
      aria-labelledby="ac-courses-title"
    >
      <div className="ac-stage ac-courses__stage">
        <header className="ac-courses__head" data-ac="courses-head">
          <div>
            <p className="ac-eyebrow">§05 — Disciplines</p>
            <h2 id="ac-courses-title">Courses in motion</h2>
          </div>
          <p>
            Five ways in. Each one taught as a method you keep, and paired with the
            habits that make it useful.
          </p>
        </header>

        <div className="ac-courses__viewport">
          <div className="ac-courses__rail" data-ac="rail">
            {courses.map((course, i) => (
              <article
                className="ac-card"
                data-ac="card"
                key={course.id}
                style={{ "--tone": course.tone } as CSSProperties}
                data-index={i}
                data-cursor="explore"
              >
                <div className="ac-card__img" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={course.image} alt="" loading="lazy" />
                </div>
                <div className="ac-card__veil" aria-hidden="true" />

                <div className="ac-card__top">
                  <span>{course.index}</span>
                  <span>{course.disciplines}</span>
                </div>

                <div className="ac-card__body">
                  <h3 className="ac-card__title">{course.title}</h3>
                  <p className="ac-card__line">{course.line}</p>
                </div>

                <div className="ac-card__foot">
                  <span className="ac-card__swatch" aria-hidden="true" />
                  <span>{course.id === "leadership" ? "The fifth discipline" : "Explore"}</span>
                </div>
              </article>
            ))}

            <article className="ac-card ac-card--door" data-ac="card" aria-hidden="true">
              <div className="ac-card__top">
                <span>→</span>
                <span>Continue</span>
              </div>
              <div className="ac-card__body">
                <h3 className="ac-card__title">Your story starts here</h3>
                <p className="ac-card__line">
                  Every discipline is an entrance. None of them is the whole school.
                </p>
              </div>
              <div className="ac-card__foot">
                <span className="ac-card__swatch" aria-hidden="true" />
                <span>Begin</span>
              </div>
            </article>

            <div className="ac-rail__spacer" aria-hidden="true" />
          </div>
        </div>

        <div className="ac-courses__bar">
          <span data-ac="course-current">01 / 05</span>
          <div className="ac-courses__track">
            <div className="ac-courses__fill" data-ac="courses-fill" />
          </div>
          <span>Scroll</span>
        </div>
      </div>
    </section>
  );
}
