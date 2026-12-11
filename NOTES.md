# Table of Metalloids: notes

*Table of Metalloids* is an interactive literature collection laid out as a periodic
table of the seven metalloids. [index.html](index.html) is the table, and each
element links to its own page, which holds a work constrained by that element's
properties. Each page is self-contained, with its own styles and scripts.

## Next in development

Publish the rebuilt Polonium and scream pages, inspect both on a real phone, and
hear Polonium's sound through a full cycle there.

## Scream (`pain/scream.html`)

[pain/scream.html](pain/scream.html), linked from `chew` in
[arsenic.html](arsenic.html), replaces the earlier `setInterval` IPA placeholder
with a continuous articulatory and signed-distance-field glyph mutator. It maps
an 11-place by 8-manner IPA coordinate space including the cells the IPA marks
as impossible (`pharyngeal plosive`, `pharyngeal nasal`, `glottal nasal`,
`velar trill`, `glottal trill`, `pharyngeal lateral fricative`,
`bilabial lateral fricative`, and neighbors) alongside unencoded white-cell
gaps.

At each coordinate, the nearest IPA characters are converted on an offscreen
192×192 canvas into exact 2D Euclidean signed distance fields via a
Felzenszwalb–Huttenlocher transform, sliced along a seeded anatomical seam,
welded with smooth-minimum fillets, deformed by Gaussian pull and curl fields,
and joined with spacing phonetic modifiers (`ˤ`, `ʼ`, `˜`, `˞`, `˚`, `ˀ`) and
subharmonic contour interference under rising vocal strain.

### Files

- `pain/scream.html` — stage, live articulatory coordinate and codepoint
  readout, 11×8 vocal-tract coordinate map, `Pause`/`Resume`, `Recut seam`,
  `Strain` slider, screen-reader summary, and `noscript` fallback.
- `pain/scream.css` — plum and acid-green palette shared with the original
  stub, laid out side by side above the fold on desktop and stacked on mobile.
- `pain/scream.js` — IPA table, seeded PRNG, Euclidean SDF builder/cache,
  cut-and-graft synthesizer, bilinear 560×560 renderer, pointer steering on both
  canvases, and autonomous waypoint loop. Supports `?x=`, `?y=`, `?strain=`,
  `?seed=`, and `?t=`, and starts paused inside `pharyngeal plosive` under
  `prefers-reduced-motion: reduce`.

## Polonium

[polonium.html](polonium.html) holds "sense of place, sense of body". Until
2026-10-18 it was one line of names whose characters were deleted or replaced one a
second until none were left. It is now a computational poem in three parts, which
loop with a new random seed each cycle:

- Each letter is an atom of polonium. Each has the same chance of decaying at any
  moment, so half are gone every half-life; 2 seconds stands for 138 days. A
  decayed letter turns lead grey and fires an alpha particle, drawn as α, that
  bounces off the other letters like a ball in Breakout. An α that runs out of
  range becomes He.
- **Paper.** The 2024 line, in a cloud chamber walled with paper. A letter that is
  hit flips to the same letter in another language's name for the word
  ([polonium/lexicon.js](polonium/lexicon.js)).
- **Body.** Marie Curie's life, in a body. A letter that is hit is rewritten as a
  random character, which is what the 2024 code did to every letter.
- **Core.** Poland partitioned, and Chopin and Kościuszko, in a gold-plated
  beryllium core. Alphas stopped in the wall free neutrons, drawn as n, which split
  letters in half and free more neutrons.

The captions are the 2024 page's sentence about paper and swallowing, continued by
a third line. Sound is off until the reader turns it on: Geiger-counter clicks,
pitched tocks for flips, a muffled heartbeat in the body, and a rising chain of
clicks in the core, all rendered from the simulation's own events.

### Files

- `polonium/poem.js` — layout, simulation, and drawing. `build(ctx, seed)` simulates
  one cycle; `buildSteps` does the same in four steps so the page can prepare the
  next cycle during the closing hold without stalling a frame; `draw(ctx, S, t)`
  paints any moment.
- `polonium/sound.js` — click synthesis from the event list.
- `polonium/lexicon.js` — the other names for each word of the 2024 line.
- `polonium.html` — page, captions, the Pause and Sound controls, and a text
  version of the three lines for screen readers. `?t=30` opens at 30 seconds.
  With reduced motion set, the poem opens paused on a frame from the first part.

## Log

**2026-11-18 — Antigravity —** Rebuilt `pain/scream.html`, `pain/scream.css`,
and `pain/scream.js` from the 2024 `setInterval` IPA placeholder into a
continuous articulatory and SDF cut-and-graft glyph mutator.

Checked in headless Google Chrome against the local root server on port 8000:

- Verified `arsenic.html` links `chew` to `pain/scream.html`.
- Loaded `pain/scream.html` with zero console errors and zero failed assets
  (ignoring the browser's automatic `favicon.ico` request). `Averia Sans Libre`
  reported loaded, and all 85 IPA symbols tested in the matrix rendered without
  missing-glyph `.notdef` boxes.
- Tested deterministic URL coordinates and measured `window.__screamState`:
  standard cell `?x=0&y=0&strain=0` rendered pure `U+0070 p` (`inkCoverage`
  0.07, 1 connected component), while impossible cells (`?x=9&y=0&strain=0.7`
  pharyngeal plosive, `?x=7&y=2&strain=0.82` velar trill, `?x=10&y=2&strain=0.9`
  glottal trill, `?x=9&y=4&strain=0.82` pharyngeal lateral fricative,
  `?x=0&y=4&strain=0.74` bilabial lateral fricative) and interstitial gap
  `?x=4.5&y=3.5&strain=0.55` produced unified grafted glyphs (`inkCoverage`
  0.0665–0.1045, 1 connected component each) and updated the codepoint collision
  readout.
- Verified interactive controls: `Pause` freezes the canvas (identical data URLs
  500 ms apart), `Recut seam` alters the contour and `seamAngle` at fixed
  coordinates, clicking `#chart-canvas` steers the locus, and `#strain-slider`
  updates `strain`.
- Checked layout at `1280×800` (desktop `scrollH` 800, `scrollW` 1280) and
  `390×844` (mobile `scrollW` 390) with zero horizontal overflow, and visually
  inspected PNG captures of both viewports.

Not checked: touch dragging on a physical phone or tablet, and Xyh has not yet
reviewed the mutated glyph proportions and strain behavior by eye. Not pushed.

**2026-10-18 — Claude Code —** Rebuilt the Polonium page from a reel made first to
test the reading. Its engine was forked into `polonium/`, which is now the
canonical copy; the reel is a fixed record of the demo. The page keeps the 2024
pretitle, heading, element paragraph, and piece title, sets them in Old Standard
TT, and fills the heading with Xyh's pitchblende texture, which also lies faintly
under the page. One typo in the 2024 paragraph was corrected: "indepedent" to
"independent".

Checked in the browser and in headless Edge:

- The page and its seven resources load with status 200 and no console errors.
  The one 404 is the browser's automatic request for a favicon.
- Fonts report loaded. Drawing takes about 2 ms a frame.
- Simulating a cycle takes about 600 ms on this machine. At first it ran at the
  loop boundary and would have frozen the animation, so the next cycle is now built
  during the last 2.5 seconds, one run per task. Long tasks measured 61 and 258 ms
  inside the static hold, and a page opened at 35 s showed the first caption of a
  new cycle six seconds later.
- No horizontal scroll at 390 px or 1280 px. The canvas measured 358 px and
  540 px wide.
- Pause freezes the canvas: two snapshots 0.7 s apart were identical. The Sound
  button toggles its label and `aria-pressed`.

Not checked: the sound was not heard through the page (the same synthesis was
heard in the reel), and nothing was tried on a real phone. Not pushed.

2026-12-11 — Codex — Embedded the YouTube render below “in the outer hallway” on Silicon. Checked the video ID in both links and ran the rendered page detector. It flagged existing prose line lengths. Playback remains unverified.

2026-12-11 — Codex — Matched the Silicon passage to the render captions. Compared the paragraph served on localhost with all 46 SRT cues joined in order.

2026-12-11 — Codex — Integrated Slide into the original index and styled all seven standalone element readers. Each work has a shareable fragment. Silicon scrolls through both pieces and film with navigation dots. Chrome at 390 and 1280 px compared the original and new landing geometry, rolled lines, played audio through all seven readers, checked the film anchor and dots, and toggled Polonium’s playback. Real-phone listening remains open.
