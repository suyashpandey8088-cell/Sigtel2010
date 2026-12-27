import Link from "next/link";
import { company } from "@/lib/content/site";
import { Magnetic } from "../magnetic";

const MARKS = ["✦", "V", "✦", "A", "✦", "V", "✦", "A"];

/**
 * §8 — the close. Three lines at cinematic scale converge over the crest while
 * the field floods crimson, then the only real call to action on the page.
 */
export function Finale() {
  return (
    <section
      className="ac-scene ac-finale"
      data-theme="dark"
      id="ac-finale"
      data-scene="finale"
      aria-labelledby="ac-finale-title"
    >
      <div className="ac-stage ac-finale__stage">
        <div className="ac-potential__panel" data-ac="finale-flood" aria-hidden="true" />

        <div className="ac-finale__converge" aria-hidden="true">
          {MARKS.map((mark, i) => (
            <i key={`${mark}-${i}`} data-ac="converge" data-i={i}>
              {mark}
            </i>
          ))}
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="ac-finale__crest"
          src="/brand/victory-always-mark.png"
          alt=""
          data-ac="finale-crest"
          aria-hidden="true"
        />

        <div>
          <h2 className="ac-finale__lines" id="ac-finale-title">
            <span data-ac="finale-line">Your story.</span>
            <span data-ac="finale-line">Your potential.</span>
            <span data-ac="finale-line">Your victory.</span>
          </h2>

          <div className="ac-finale__cta" data-ac="finale-cta">
            <Magnetic strength={0.3} max={14}>
              <Link className="ac-button" href="/contact" data-cursor="begin">
                <span>Begin your victory</span>
              </Link>
            </Magnetic>
            <small>
              Or write to {company.email} · {company.phone.primary}
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * A short closing plate. The experience ends in ink so the eye lands, with the
 * academy's own words and the site's real contact details.
 */
export function AcademyFooter() {
  return (
    <footer className="ac-footer">
      <div className="ac-footer__grid">
        <div className="ac-footer__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/victory-always-mark.png" alt="" />
          <div>
            <p>Victory Always Academy</p>
            <span>An initiative of {company.legalName}</span>
          </div>
        </div>

        <div>
          <h3>The academy</h3>
          <ul>
            <li>
              <Link href="/academy">The experience</Link>
            </li>
            <li>
              <Link href="/reveal">The film</Link>
            </li>
            <li>
              <Link href="/about">The company</Link>
            </li>
            <li>
              <Link href="/contact">Enquiries</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3>Reach us</h3>
          <ul>
            <li>
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </li>
            <li>
              <a href={company.phone.primaryHref}>{company.phone.primary}</a>
            </li>
            <li>
              <a href={company.address.maps} target="_blank" rel="noreferrer noopener">
                {company.address.city}, {company.address.state}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="ac-footer__base">
        <span>
          © {new Date().getFullYear()} {company.legalName}
        </span>
        <span>Photography is illustrative of the academy experience</span>
      </div>
    </footer>
  );
}
