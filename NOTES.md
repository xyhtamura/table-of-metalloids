# Table of Metalloids: notes

*Table of Metalloids* is an interactive literature collection laid out as a periodic
table of the seven metalloids. [index.html](index.html) is the table, and each
element links to its own page, which holds a work constrained by that element's
properties. Each page is self-contained, with its own styles and scripts.

## Next in development

Publish the rebuilt Polonium page, then hear the sound on a phone and watch a full
cycle there.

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
