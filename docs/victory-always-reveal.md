# The Rise of Excellence — Victory Always Academy

A twelve-second, 16:9, 4K logo reveal built around the supplied crest, plus the
machinery to play it live in the browser and to render it to a film.

The rule that shapes everything: **the artwork is the authority**. The crest is
never redrawn, re-lettered or stretched. It is decomposed into its own real
parts — gold rim, fourteen laurel clusters, the VA monogram, all twenty
wordmark letters, both stars — and the film assembles those parts. The last
beat crossfades to the untouched mark, so the held final frame is pixel-for-pixel
the supplied logo.

---

## Where it lives

| | |
| --- | --- |
| Screening room | `/reveal` — live player, scrub bar, sound, full screen, 4K still export |
| Film (4K UHD) | `public/brand/film/victory-always-academy-4k.mp4` |
| Film (web) | `public/brand/film/victory-always-academy-1080p.mp4` |
| Final frame | `public/brand/film/final-frame-4k.jpg` |
| Supplied artwork | `public/brand/victory-always-source.jpg` |
| Keyed artwork | `public/brand/victory-always-mark.png` (transparent) |
| Animation assets | `public/brand/reveal/{atlas.png, rim.png, manifest.json}` |
| The film | `lib/reveal/scene.ts` (timeline + rendering) |
| The score | `lib/reveal/score.ts` (Web Audio, browser) |
| Tooling | `scripts/*.mjs`, `scripts/*.mts` |

---

## The film, beat by beat

| Time | Scene | What happens |
| --- | --- | --- |
| 0.0 – 2.0 | The darkness | A near-black room. Deep navy atmosphere rises, gold dust drifts, a soft gold light kindles at the centre. |
| 2.0 – 4.0 | The golden energy | A thread of molten gold sweeps in from the dark and lands on the crest's apex, then traces the shield's outline with a white-hot head and a spray of sparks. The outline closes with a bright pass and a low bloom. |
| 3.3 – 4.5 | The fill | Navy floods up inside the shield behind a fine line of molten metal; the gold rim catches the light. |
| 4.3 – 6.9 | The emblem | The VA monogram materialises in silver, a liquid highlight running across the letters. The laurel wreath grows leaf by leaf from the tails upward, each leaf easing into place with a small comet of light at its stem. The crest star ignites with a flash and an anamorphic streak. |
| 6.9 – 9.0 | The name | "VICTORY ALWAYS" settles in letter by letter, then "ACADEMY"; a gold sheen crosses the lettering. The foot star lights, and the frame takes the impact. |
| 9.0 – 12.0 | The finale | A restrained hit, a gold halo and slow spokes behind the shield, drifting particles, a long camera push-in that eases into a hold. The exact artwork is restored and held for the last two seconds. |

Motion: a single continuous push-in (1.00 → 1.055) with a short, decaying shake
on the final hit. Twelve seconds, 30 fps, 3840 × 2160 in the master.

The score runs in parallel: sub rumble and air, a shimmer of high sines, a
band-passed noise arc for the sweep, FM bells for every reveal, a detuned pad
that swells into the hit, then a ringing tail.

---

## Playing it

`/reveal` renders at device resolution on a 16:9 stage. It autoplays silently
(after a browser gesture it can start with sound), and offers play/pause,
replay, mute, a scrub bar with chapter marks, full screen, and a **4K still**
button that renders the final frame at 3840 × 2160 and downloads it.

Keyboard: `space` play/pause · `R` replay · `M` sound · `F` full screen.
`prefers-reduced-motion` shows the finished crest and waits to be asked.

The stage is a canvas; every pixel comes from `lib/reveal/scene.ts`. Nothing
about the film is a video file at runtime.

---

## Rebuilding the assets

```bash
node scripts/extract-mark.mjs   # cream background -> transparent, fringe eroded
node scripts/build-layers.mjs   # pieces, atlas, rim, manifest
```

`extract-mark.mjs` keys the supplied JPEG with a border flood fill (a colour
key alone would eat the white monogram), erodes one pixel to remove the cream
fringe, feathers the edge and trims.

`build-layers.mjs` then:

1. classifies gold and light pixels in HSV;
2. finds the gold ring by distance from the silhouette, the laurel clusters by
   connected components, the monogram as the two large light components, and the
   wordmark by column runs inside the two text bands;
3. grows each seed by a few pixels so a piece carries its own shading, packs
   them into `atlas.png` and writes `manifest.json` (geometry, palette,
   silhouette contour, border thickness);
4. writes `rim.png` — the gold band, its lit bevel and the cream pinstripe,
   inpainted where leaf tips overlap.

The shield's interior is drawn as vectors in the film, so it stays crisp at 4K
and never leaves a hole where a piece has not arrived yet.

---

## Rendering the film

```bash
# the score -> .preview/score.wav (48 kHz / 24-bit)
npx tsx scripts/render-audio.mts

# 4K master, then the lighter web version
FFMPEG_BIN=/path/to/ffmpeg npx tsx scripts/render-film.mts 3840 2160 public/brand/film/victory-always-academy-4k.mp4
FFMPEG_BIN=/path/to/ffmpeg npx tsx scripts/render-film.mts 1920 1080 public/brand/film/victory-always-academy-1080p.mp4
```

`render-film.mts` draws the same timeline frame by frame in Node
(`@napi-rs/canvas`) and pipes raw frames straight into ffmpeg — no intermediate
frames on disk. `ffmpeg` is taken from `$FFMPEG_BIN`, else the `PATH`; this
sandbox has no system ffmpeg, so the build used the binary from
`pip install imageio-ffmpeg`.

Headless renderers have no audio device, so `node-web-audio-api` cannot be used
here; `render-audio.mts` therefore renders the same cue sheet with a small
additive/convolution engine (sines, FM bells, state-variable filtered noise, a
pad through a sweeping low-pass, comb/allpass hall). The browser plays
`lib/reveal/score.ts` — the same cues through Web Audio.

Preview stills of any moment:

```bash
npx tsx scripts/render-stills.mts 0.5 3.0 6.4 11.9   # -> .preview/*.png
```

---

## Fidelity notes

- Palette, weights and spacing all come from the supplied artwork.
- The gold rim in the film is the artwork's own rim raster; the trace stroke is
  clipped to the artwork's silhouette and fades into that raster as it closes.
- The wordmark pieces are the artwork's letters — the film never sets type.
- The final two seconds are the untouched mark, so no drift, no morphing, no
  re-spelling.
- The crest occupies 77.5% of the frame height, optically centred; the camera
  push-in is 5.5% over ten seconds.

## Credit

Artwork: Victory Always Academy crest (supplied). Score, motion and tooling
originated for this film.
