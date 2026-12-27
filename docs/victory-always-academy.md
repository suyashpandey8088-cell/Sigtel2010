# Victory Always Academy — the immersive experience

`/academy` is a scroll-driven film-in-a-page: eight acts, one continuous colour
field, and a single sticky stage per act. It is a separate route with its own
top bar, chapter rail, cursor and finale, so the light editorial chrome of the
SIG-TEL site stays off it (`BARE_ROUTES` in `components/layout/chrome-gate.tsx`).

| | |
| --- | --- |
| Route | `/academy` |
| Experience | `components/academy/experience.tsx` (chrome + every timeline) |
| Styles | `app/academy/academy.css` (scoped to `.ac-root`) |
| Data | `lib/academy/data.ts` (copy, courses, milestones, wall, palette) |
| Shared state | `lib/academy/scroll-state.ts` (progress / velocity / pointer for WebGL) |
| Score | `lib/academy/score.ts` (synthesised, opt-in, silent by default) |
| Crest | `lib/academy/crest.ts` (the film's own outline, 129 points) |
| Imagery | `public/academy/*.jpg` — illustrative, labelled as such in the footer |

## The eight acts

| # | Scene | Colour | What moves |
| --- | --- | --- | --- |
| 1 | The film | ink → ivory | the 1080p film plays full-bleed, shrinks into a letterboxed plate, then is pushed off by the page |
| 2 | The mindset | ivory | `VICTORY` assembles letter by letter at 18.6vw, a gold crest turns in WebGL, ribbons drift, then the letters scatter past the edges while the field opens to crimson |
| 3 | Manifesto | ivory | sticky type column, a sentence that lights word by word, two photographs revealed through vertical clips with counter-parallax |
| 4 | The climb | crimson | five ivory steps in real 3D (rotated, lifted, with crimson risers), five milestones lighting in turn, drifting academic glyphs |
| 5 | Disciplines | orange | vertical scroll drives the rail horizontally through a shallow Y-rotation; the centred card lifts; the counter and the progress hairline follow |
| 6 | Potential | crimson | four words at building scale — DISCOVER. LEARN. EVOLVE. CONQUER. — over a flooded panel and a ghosted `VICTORY` |
| 7 | The wall | pink | eight photographs fly in from different depths, settle into a collage, then the whole wall pushes toward the viewer |
| 8 | Your victory | crimson → burgundy | the flood rises, the crest surfaces, marks converge, three lines land, and the only CTA on the page appears |

A closing ink footer carries the real contact details.

## How the motion is built

**Pinning is `position: sticky`, scrubbed by ScrollTrigger.** Each act is a tall
section (190–300vh) with a `100svh` sticky stage. ScrollTrigger does not pin the
element itself; it scrubs a timeline across the section's range. This is the
jank-free way to pin: no wrapper transforms, no pin-spacer recalculation, and
resize/refresh just work. Nothing intercepts the wheel — Lenis (mounted site-wide
in `components/providers/smooth-scroll.tsx`) keeps the scroll native, so the page
is as responsive as it is cinematic.

**Every act is composed as it enters.** Timelines run from `top bottom` (the
section's top reaching the bottom of the viewport) to `bottom bottom`, so the
first ~25–35% of each timeline plays while the act is sliding in, and the act is
fully composed by the time it is pinned. This is what keeps the handoffs from
feeling like empty screens.

**The colour field** is six fixed washes stacked under the content. Each wash
fades in across its act's approach, so colours morph into one another instead of
cutting; the one hard pair (ink → ivory) is hidden behind the film plate, which
is still opaque when the ivory wash arrives.

**The chrome reads the field, not the chapter.** On every frame the ticker finds
the topmost wash above 55% opacity and sets `data-chrome` on the root, so the top
bar is always legible — with one exception: while the film plate still crosses
the top bar, the chrome is forced to ivory-on-dark.

**Scroll velocity** is measured from scroll deltas, eased, and published to
`academyScroll`. It stretches the hero's type, speeds the marquee, and is read by
the WebGL scene. Pointer position is eased the same way and drives ribbon parallax
and the 3D rig.

## The two WebGL moments

`components/academy/emblem-scene.tsx` extrudes the crest outline
(`lib/academy/crest.ts`, sampled from `public/brand/reveal/manifest.json`) into a
gold mark with a crimson orbit and four satellites. It reacts to scroll progress
and to the pointer through `academyScroll`, and it is mounted only when the
device earns it: fine pointer, ≥760px, WebGL available, no reduced-motion
preference. Everyone else gets the flat mark at 25% opacity — the same artwork,
no GPU cost. The canvas pauses (`frameloop="never"`) when it leaves the viewport.

## Accessibility, mobile, reduced motion

- No scroll hijacking: native scroll position throughout; anchors go through
  Lenis, the chapter rail scrolls with `lenis.scrollTo`.
- `prefers-reduced-motion: reduce` removes every timeline. Each act then states
  its own background colour, stages become static, and all type rests visible —
  the page reads as an editorial document rather than an animation.
- Mobile (<1080px) simplifies: no chapter rail, no WebGL, a compact staircase
  layout, shorter stages. The horizontal rail and the kinetic words still work.
- The custom cursor only mounts for `(hover: hover) and (pointer: fine)`; touch
  devices keep the normal cursor. Context labels ride on `data-cursor`
  (`explore`, `view`, `begin`, `enquire`).
- Split type is a single readable node: the wrapper carries `aria-label`, the
  fragments are `aria-hidden`.
- Sound is off by default and only starts from a click on the sound control.

## Tuning

| Want to change | Where |
| --- | --- |
| Act length / total scroll | the `height` of each `.ac-*` section in `academy.css` (~17,000px total at 1440×900) |
| Colour stops | `BACKGROUNDS` in `experience.tsx` + `palette` in `data.ts` |
| Copy, courses, milestones, wall images | `lib/academy/data.ts` |
| Choreography | the timeline block in `experience.tsx` — positions are fractions of a 1-unit timeline |
| Crest silhouette | regenerate `lib/academy/crest.ts` from the manifest contour |

## Photography

The eight images in `public/academy/` were generated for this route as
illustrative stand-ins for academy photography. They are labelled "Illustrative
image" in the manifesto figures and credited in the footer. Replace them with real
academy photographs at the same aspect ratios (4 landscape 16:9, 4 portrait 4:5)
and nothing else needs to change.

## Verification

```
npx tsc --noEmit          # clean
npm run build             # /academy is static, 166 kB first load (three.js is lazy)
```

Checked in a headless Chromium at 1440×900, 1920×1080 and 390×844: no console
errors, no horizontal overflow (`scrollWidth === innerWidth`), chapters switch
correctly, and the reduced-motion pass renders a complete static document.
