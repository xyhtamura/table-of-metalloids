// Polonium: "sense of place, sense of body" (Table of Metalloids). build(ctx, seed) runs
// one cycle's particle simulation; draw(ctx, S, t) paints any moment of it, so the page
// can pause, resume, and stay in step with the sound. Each cycle takes a new seed.
//
// Forked on 2026-10-18 from ephemeralrenders/polonium-reel/reel.js, the reel that
// tested this reading. This copy is now the canonical one; the reel is a fixed record.
// What changed here: the title, captions, and background belong to the page, so the
// canvas draws only the container and the counters; the box sits at the top of a
// shorter canvas; the seed is a parameter.
//
// Each letter is an atom and a tile. Every atom has the same constant chance of
// decaying, so the count halves every half-life. A decay turns the letter to lead
// (Po-210 decays to Pb-206, which is stable) and fires an alpha, drawn as the glyph α.
// Po-210's alphas all leave with the same energy, so they all have the same range.
// An alpha that hits a tile glances off it, as alphas scatter off nuclei, and acts on
// the tile. An alpha that runs out of range picks up two electrons and is helium.
//
// The 2024 page says the radiation "can be stopped by a thin sheet of paper, but when
// swallowed will cause extreme tissue damage". The reel has three runs, each with its
// own container and its own line (LINES below):
//
//   A, paper. A cloud chamber walled with paper. Alphas leave vapour tracks, flip the
//     tiles they hit to the same letter in another language's name for the word
//     (lexicon.js), and stop at the paper, which they scorch.
//   B, body. The wall is skin. Ranges are short and the walls turn the alphas back.
//     A tile that is hit is rewritten with a random printable character, as the 2024
//     code did. A counter outside hears little, so the sound is muffled.
//   C, core. Polonium packed in beryllium (the "Urchin" initiator) was the neutron
//     source that started the earliest plutonium bombs, the Trinity Gadget and Fat
//     Man: an alpha stopped in beryllium frees a neutron. Here the
//     wall is beryllium and the line plays the fissile core. A neutron (n, which
//     leaves no track) that hits a tile splits it; the halves fly apart, each later
//     throws off a beta (β), and the split frees two or three more neutrons.
//
// Ranges and times are compressed for the picture. A Po-210 alpha (5.3 MeV) goes
// under 4 cm in air and under 0.1 mm in tissue; a fission generation takes about 10 ns.

import LEX from './lexicon.js';

export const W = 1080, H = 1290;

// One line per run, a word per row, alternating place and body as the 2024 line does.
// A is the 2024 line, in order; "Alexander Litvinenko" stays on one row.
// B is Marie Curie's body: born Maria in Warsaw, died of aplastic anaemia at the
//   Sancellemoz sanatorium in 1934, buried at Sceaux, moved to the Panthéon in 1995;
//   her notebooks are kept in lead-lined boxes.
// C is Poland partitioned, and two Polish bodies partitioned: Chopin's heart is in
//   Warsaw and his body in Paris; Kościuszko's body is in Wawel, his heart in Warsaw,
//   and part of his organs at Zuchwil.
// B and C are drafts by Claude Code for Xyh to rewrite.
export const LINES = [
  ['Curie', 'Polonia', 'Marie', 'Prussia', 'USSR', 'Pierre',
    'Czechoslovakia', 'Alexander Litvinenko', 'Danzig'],
  ['Maria', 'Warszawa', 'marrow', 'Sorbonne', 'anaemia', 'Sancellemoz',
    'notebook', 'Sceaux', 'lead', 'Panthéon'],
  ['Rzeczpospolita', 'Chopin', 'Galicia', 'heart', 'Prussia', 'Kościuszko',
    'Wawel', 'Zuchwil', 'Warszawa']
];

// One caption per run, shown by the page under the canvas.
export const CAPS = [
  'its radiation can be stopped|by a thin sheet of paper,',
  'but when swallowed will cause|extreme tissue damage.',
  'packed in beryllium, it can start|a chain reaction.'
];

export const CUE = {
  caps: [[0.4, 6.8], [14.9, 20.4], [26.7, 32.2]],
  swaps: [[14.6, 16.0], [26.4, 27.8]],
  runs: [{ t0: 2.4, len: 12 }, { t0: 16.2, len: 10 }, { t0: 28.0, len: 8.5 }],
  end: 39.0
};
export const DURATION = CUE.end;

export const HALF_LIFE = 2.0;          // seconds of reel standing for one half-life
const DAYS = 138.376;                  // Po-210 half-life in days
const NS_PER_S = 33;                   // run C: reel seconds to nanoseconds

const DT = 1 / 240;                    // simulation step
const ALPHA = [                        // per run: range px, speed px/s, range lost per hit
  { range: 480, speed: 640, hitCost: 60 },
  { range: 110, speed: 420, hitCost: 25 },
  { range: 700, speed: 640, hitCost: 30 }
];
const NEUTRON = { range: 650, speed: 300 };
const BE_YIELD = 0.25;                 // share of alphas stopped in beryllium that free a neutron
const N_DELAY = [0.25, 0.7];           // seconds from a split to its neutrons leaving
const BETA = { range: 150, speed: 520 };
const LIFE = [1.8, 2.0, 0.8];          // track visible life per run; run C's is for β
const SCAR = 0.16;                     // opacity a run B track keeps after it fades

const COL = {
  po: '#f2d4a9',
  poGlow: 'rgba(255,214,150,0.6)',
  pb: '#8b90a3',
  outline: '#241520',
  flash: '#fff1c7',
  text: '#f2d4a9',
  vapor: [236, 229, 216],
  wound: [214, 70, 84],
  beta: [206, 240, 120]
};

const BOX = { x: 64, y: 24, w: 952, h: 1160 };
const SHAPES = [
  { wall: '#e7d0a6', cham: '#110c12', ww: 34, r: 12 },     // paper
  { wall: '#cf8f86', cham: '#43172a', ww: 12, r: 120 },    // skin
  { wall: '#c9a75e', cham: '#0c0f1d', ww: 22, r: 340 }     // beryllium, gold-plated
];

const FONT = '"Old Standard TT"';
const PFONT = '"EB Garamond"';

// ---------------------------------------------------------------------------

export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, t) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixRGB = (a, b, k) => hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], k)));
const mix = (a, b, k) => `rgb(${mixRGB(a, b, k).join(',')})`;
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const hash = (i, j) => { const r = mulberry32(i * 7919 + j * 104729 + 13); return r(); };

function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The container at time t, blended across the two swaps.
function shapeAt(t) {
  const k1 = smooth(...CUE.swaps[0], t), k2 = smooth(...CUE.swaps[1], t);
  const a = SHAPES[0], b = SHAPES[1], c = SHAPES[2];
  const pick = (f) => k2 > 0 ? lerp(f(b), f(c), k2) : lerp(f(a), f(b), k1);
  const col = (f) => k2 > 0 ? mix(f(b), f(c), k2) : mix(f(a), f(b), k1);
  return { k1, k2, ww: pick(s => s.ww), r: pick(s => s.r), wall: col(s => s.wall), cham: col(s => s.cham) };
}

function innerOf(shape) {
  return { cx: BOX.x + BOX.w / 2, cy: BOX.y + BOX.h / 2, hw: BOX.w / 2 - shape.ww, hh: BOX.h / 2 - shape.ww,
    r: Math.max(4, shape.r - shape.ww) };
}

// Signed distance to a rounded rectangle: negative inside.
function sdBox(b, x, y) {
  const qx = Math.abs(x - b.cx) - b.hw + b.r, qy = Math.abs(y - b.cy) - b.hh + b.r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - b.r;
}
function sdNormal(b, x, y) {
  const e = 0.5;
  const nx = sdBox(b, x + e, y) - sdBox(b, x - e, y), ny = sdBox(b, x, y + e) - sdBox(b, x, y - e);
  const l = Math.hypot(nx, ny) || 1;
  return [nx / l, ny / l];
}

// ---------------------------------------------------------------------------
// Tiles. Each letter has faces: itself, then the letter at its position in each
// other name for its word.

function facesFor(word, i) {
  const n = word.length, out = [word[i]];
  for (const [, name] of LEX[word] || []) {
    const chars = [...name];
    out.push(i === n - 1 ? chars.slice(i).join('') : (chars[i] ?? ''));
  }
  return out;
}

// One run's line: its tiles, rows, type size, and decay schedule.
function makeLayout(ctx, ROWS, lex, seed) {
  ctx.font = `700 100px ${FONT}`;
  const widest = Math.max(...ROWS.map(r => ctx.measureText(r).width));
  const size = Math.min(80, Math.floor(100 * 720 / widest), Math.floor((BOX.h - 150) / (ROWS.length * 1.42)));
  const lead = size * 1.42;
  const fontStr = `700 ${size}px ${FONT}`;
  ctx.font = fontStr;
  const wcache = new Map();
  const wOf = s => { if (!wcache.has(s)) wcache.set(s, s ? ctx.measureText(s).width : 0); return wcache.get(s); };
  const space = ctx.measureText(' ').width;

  const slots = [], rows = [];
  const top = BOX.y + BOX.h / 2 - lead * (ROWS.length - 1) / 2;
  ROWS.forEach((row, ri) => {
    const base = top + ri * lead + size * 0.3;
    const items = [];
    row.split(' ').forEach((word, wi) => {
      if (wi) items.push({ space: true });
      for (let i = 0; i < word.length; i++) {
        const s = { id: slots.length, row: ri, faces: lex ? facesFor(word, i) : [word[i]], base, cy: base - size * 0.32 };
        slots.push(s);
        items.push({ slot: s.id });
      }
    });
    rows.push(items);
  });
  for (const s of slots) for (const f of s.faces) wOf(f);

  const rDecay = mulberry32(seed);
  const lambda = Math.LN2 / HALF_LIFE;
  for (const s of slots) {
    s.te = -Math.log(1 - rDecay()) / lambda;
    const th = rDecay() * Math.PI * 2;
    s.dx = Math.cos(th); s.dy = Math.sin(th);
  }
  return { slots, rows, size, fontStr, wOf, space, hh: size * 0.4 };
}

export function build(ctx, seed) {
  const steps = buildSteps(ctx, seed);
  let r;
  do r = steps.next(); while (!r.done);
  return r.value;
}

// The same build in four steps, one simulated run per step, so a page can spread a
// cycle's preparation over several tasks instead of stalling one frame.
export function* buildSteps(ctx, seed) {
  const S = { runs: [], sounds: [], seed };
  S.layouts = LINES.map((rows, m) => makeLayout(ctx, rows, m === 0, seed + 100 * m));
  for (const m of [0, 1, 2]) {
    yield;
    S.runs.push(simulate(S, m));
  }

  // Paper fibres, drawn on the wall band.
  const rf = mulberry32(seed + 3);
  S.fibres = [];
  for (let i = 0; i < 900; i++) {
    let x, y;
    if (rf() < 0.5) { x = BOX.x + rf() * BOX.w; y = rf() < 0.5 ? BOX.y + rf() * 34 : BOX.y + BOX.h - rf() * 34; }
    else { y = BOX.y + rf() * BOX.h; x = rf() < 0.5 ? BOX.x + rf() * 34 : BOX.x + BOX.w - rf() * 34; }
    S.fibres.push({ x, y, a: rf() * Math.PI, l: 3 + rf() * 9 });
  }
  // Cloud-chamber mist.
  const rm = mulberry32(seed + 4);
  S.mist = [];
  for (let i = 0; i < 280; i++) {
    S.mist.push({ x: BOX.x + 34 + rm() * (BOX.w - 68), y0: rm() * (BOX.h - 68), v: 18 + rm() * 34, r: 0.8 + rm() * 1.1, o: 0.08 + rm() * 0.2 });
  }
  // Heartbeat under run B, matching the picture's pulse.
  S.beats = [];
  for (let c = Math.floor(CUE.swaps[0][0] * 1.1); c / 1.1 < CUE.swaps[1][1]; c++) {
    for (const [off, g] of [[0.1, 1], [0.3, 0.6]]) {
      const t = (c + off) / 1.1;
      const k = smooth(...CUE.swaps[0], t) * (1 - smooth(...CUE.swaps[1], t));
      if (k > 0.01) S.beats.push({ t, g: g * k });
    }
  }
  return S;
}

// Row layout from the tiles' current widths: centre x of each slot.
function layoutRow(L, items, widthOf, out) {
  let total = 0;
  for (const it of items) total += it.space ? L.space : widthOf(it.slot);
  let x = W / 2 - total / 2;
  for (const it of items) {
    const w = it.space ? L.space : widthOf(it.slot);
    if (!it.space) out[it.slot] = x + w / 2;
    x += w;
  }
}

// ---------------------------------------------------------------------------
// One run of the simulation. Times in the result are relative to the run's start.

function simulate(S, mode) {
  const run = CUE.runs[mode], L = S.layouts[mode];
  const rng = mulberry32(S.seed + 10 * (mode + 1));
  const inner = innerOf(SHAPES[mode]);
  const N = L.slots.length;
  const face = new Int32Array(N), str = L.slots.map(s => s.faces[0]);
  const alive = new Uint8Array(N).fill(1);
  const width = i => alive[i] ? L.wOf(str[i]) : 0;
  const pos = new Float64Array(N);
  const relayout = r => layoutRow(L, L.rows[r], width, pos);
  L.rows.forEach((_, r) => relayout(r));

  const rec = L.slots.map(() => ({ flips: [], fission: null }));
  const balls = [], marks = [], sounds = [], pending = [];
  let live = [];
  const decays = L.slots.filter(s => s.te <= run.len).sort((p, q) => p.te - q.te);
  let di = 0;

  const spawn = (kind, x, y, dx, dy, t, ignore, p) => {
    const b = { kind, t0: t, x, y, dx, dy, used: 0, range: p.range, speed: p.speed, cost: p.hitCost || 0,
      ignore, pts: [x, y], end: null, id: balls.length };
    balls.push(b); live.push(b);
  };
  const turn = (b, a) => { const c = Math.cos(a), s = Math.sin(a); [b.dx, b.dy] = [b.dx * c - b.dy * s, b.dx * s + b.dy * c]; };

  for (let step = 0; step < (run.len + 8) / DT; step++) {
    const t = step * DT;
    while (di < decays.length && decays[di].te <= t) {
      const s = decays[di++];
      if (!alive[s.id]) continue;
      spawn('α', pos[s.id], s.cy, s.dx, s.dy, t, s.id, ALPHA[mode]);
      sounds.push({ t, type: mode === 1 ? 'decayB' : 'decay' });
    }
    pending.sort((p, q) => p.t - q.t);
    while (pending.length && pending[0].t <= t) { const p = pending.shift(); spawn(...p.args(t)); }
    if (di >= decays.length && !live.length && !pending.length) break;

    for (const b of live) {
      const px = b.x, py = b.y;
      if (b.kind === 'β') turn(b, (rng() - 0.5) * 0.45);
      let nx = px + b.dx * b.speed * DT, ny = py + b.dy * b.speed * DT;
      b.used += b.speed * DT;

      if (sdBox(inner, nx, ny) > -8) {
        if (mode === 0 && b.kind === 'α') {
          b.end = { t, x: nx, y: ny, how: 'wall' };
          marks.push({ t, x: nx + b.dx * 18, y: ny + b.dy * 18, r: 5 + rng() * 5 });
        } else if (mode === 2 && b.kind === 'α') {
          const freed = rng() < BE_YIELD;
          b.end = { t, x: nx, y: ny, how: freed ? 'be' : 'wall' };
          if (freed) {
            const [gx, gy] = sdNormal(inner, nx, ny);
            const a = Math.atan2(-gy, -gx) + (rng() - 0.5) * 2;
            spawn('n', px, py, Math.cos(a), Math.sin(a), t, null, NEUTRON);
            sounds.push({ t, type: 'be' });
          }
        } else {
          const [gx, gy] = sdNormal(inner, nx, ny);
          const d = b.dx * gx + b.dy * gy;
          b.dx -= 2 * d * gx; b.dy -= 2 * d * gy;
          nx = px; ny = py;
        }
      }

      if (!b.end && b.kind !== 'β') {
        if (b.ignore != null) {
          const s = L.slots[b.ignore];
          if (Math.abs(nx - pos[s.id]) > width(s.id) / 2 + 2 || Math.abs(ny - s.cy) > L.hh + 2) b.ignore = null;
        }
        for (let j = 0; j < N; j++) {
          if (j === b.ignore || !alive[j]) continue;
          const w = width(j);
          if (w < 3) continue;
          const s = L.slots[j];
          if (Math.abs(nx - pos[j]) >= w / 2 || Math.abs(ny - s.cy) >= L.hh) continue;
          // Glance off the tile, as a ball off a brick, with a little scatter.
          if (Math.abs(px - pos[j]) >= w / 2) b.dx = -b.dx; else b.dy = -b.dy;
          turn(b, (rng() - 0.5) * 0.35);
          nx = px; ny = py;

          if (b.kind === 'α' && mode === 0) {
            const from = str[j];
            face[j] = (face[j] + 1) % s.faces.length;
            str[j] = s.faces[face[j]];
            rec[j].flips.push({ t, from, to: str[j] });
            relayout(s.row);
            b.used += b.cost;
            sounds.push({ t, type: 'flip', row: s.row });
          } else if (b.kind === 'α' && mode === 1) {
            const from = str[j];
            str[j] = String.fromCharCode(33 + Math.floor(rng() * 94));
            rec[j].flips.push({ t, from, to: str[j] });
            relayout(s.row);
            b.used += b.cost;
            sounds.push({ t, type: 'hitB' });
          } else if (b.kind === 'α') {
            b.used += b.cost;
          } else if (b.kind === 'n') {
            const ax = rng() * Math.PI * 2, x = pos[j], y = s.cy;
            rec[j].fission = { t, x, y, ax: Math.cos(ax), ay: Math.sin(ax), str: str[j], w };
            alive[j] = 0;
            relayout(s.row);
            b.end = { t, x: nx, y: ny, how: 'absorbed' };
            sounds.push({ t, type: 'fission' });
            const k = rng() < 0.5 ? 2 : 3;
            for (let m = 0; m < k; m++) {
              const a = rng() * Math.PI * 2, delay = lerp(N_DELAY[0], N_DELAY[1], rng());
              pending.push({ t: t + delay, args: tt => ['n', x, y, Math.cos(a), Math.sin(a), tt, null, NEUTRON] });
            }
            for (const side of [-1, 1]) {
              const delay = 0.3 + rng() * 0.9, a = rng() * Math.PI * 2, f = rec[j].fission;
              pending.push({ t: t + delay, args: tt => {
                const d = fragTravel(tt - t) * side;
                sounds.push({ t: tt, type: 'beta' });
                return ['β', x + f.ax * d, y + f.ay * d, Math.cos(a), Math.sin(a), tt, null, BETA];
              } });
            }
          }
          break;
        }
      }

      b.x = nx; b.y = ny;
      b.pts.push(nx, ny);
      if (!b.end && b.used >= b.range) b.end = { t, x: nx, y: ny, how: 'spent' };
    }
    live = live.filter(b => !b.end);
  }

  for (const e of sounds) S.sounds.push({ ...e, t: e.t + run.t0 });
  return { rec, balls, marks, split: rec.filter(r => r.fission).map(r => r.fission.t).sort((p, q) => p - q) };
}

const fragTravel = age => 80 * (1 - Math.exp(-Math.max(0, age) / 0.5));

// ---------------------------------------------------------------------------

function outlined(ctx, text, x, y, fill, lw) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = lw;
  ctx.strokeStyle = COL.outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

// Which caption is showing at time t, and how far it has faded in: [index, opacity].
export function captionAt(t) {
  for (let i = 0; i < CUE.caps.length; i++) {
    const [a, b] = CUE.caps[i];
    const o = smooth(a, a + 0.45, t) * (1 - smooth(b - 0.45, b, t));
    if (o > 0) return [i, o];
  }
  return [-1, 0];
}

function tileAt(rec, s, rr) {
  let cur = s.faces[0], prev = cur, tf = -1;
  for (const f of rec.flips) { if (f.t > rr) break; prev = f.from; cur = f.to; tf = f.t; }
  return { cur, prev, p: tf < 0 ? 1 : smooth(tf, tf + 0.22, rr), tf };
}

function drawBalls(ctx, S, R, mode, rr, color) {
  for (const b of R.balls) {
    if (b.t0 > rr) continue;
    const n = b.pts.length / 2;
    const k = Math.min(n - 1, Math.floor((rr - b.t0) / DT));
    const ended = b.end && rr >= b.end.t;
    const life = b.kind === 'β' ? LIFE[2] : LIFE[mode];

    // Track: droplets along the path. Neutrons are uncharged and leave none.
    if (b.kind !== 'n' && !(mode === 2 && b.kind === 'α')) {
      const c = b.kind === 'β' ? COL.beta : color;
      const floor = mode === 1 && b.kind === 'α' ? SCAR : 0;
      ctx.beginPath();
      let any = false;
      let alphaSum = 0, cnt = 0;
      for (let i = 0; i <= k; i += 2) {
        const age = rr - (b.t0 + i * DT);
        let f = age < life ? Math.pow(1 - age / life, 1.5) : 0;
        f = Math.max(f, floor);
        if (f <= 0.01) continue;
        const frac = i / n;
        const r0 = b.kind === 'β' ? 1.1 : 1.4 + 3 * frac * frac * frac + hash(b.id, i) * 0.8;
        const g = 1 + Math.min(age, life) * 1.2;
        const fall = Math.min(age, life) ** 2 * 8;
        const off = (hash(i, b.id) - 0.5) * 4;
        const x = b.pts[2 * i] - b.dy * off, y = b.pts[2 * i + 1] + b.dx * off + fall;
        ctx.moveTo(x + r0 * g, y);
        ctx.arc(x, y, r0 * g, 0, Math.PI * 2);
        alphaSum += f; cnt++; any = true;
      }
      if (any) { ctx.fillStyle = rgba(c, (0.85 * alphaSum / cnt).toFixed(3)); ctx.fill(); }
    }

    if (!ended) {
      const x = b.pts[2 * k], y = b.pts[2 * k + 1];
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (b.kind === 'α') {
        ctx.font = `italic 700 50px ${PFONT}`;
        ctx.shadowColor = mode === 1 ? 'rgba(255,120,140,0.9)' : 'rgba(255,236,190,0.9)';
        ctx.shadowBlur = 18;
        outlined(ctx, 'α', x, y, mode === 1 ? '#ffb3bd' : COL.flash, 6);
      } else if (b.kind === 'n') {
        ctx.font = `italic 700 46px ${PFONT}`;
        ctx.shadowColor = 'rgba(140,200,255,0.9)';
        ctx.shadowBlur = 16;
        outlined(ctx, 'n', x, y, '#bfe3ff', 6);
      } else {
        ctx.font = `italic 700 34px ${PFONT}`;
        outlined(ctx, 'β', x, y, '#dcff8a', 5);
      }
      ctx.restore();
    } else if (b.kind === 'α' && b.end.how === 'spent') {
      // Helium: the stopped alpha takes two electrons and drifts up.
      const age = rr - b.end.t;
      if (age < 2.2) {
        ctx.save();
        ctx.globalAlpha = smooth(0, 0.2, age) * (1 - smooth(1.4, 2.2, age));
        ctx.font = `italic 700 ${mode === 1 ? 24 : 34}px ${PFONT}`;
        ctx.textAlign = 'center';
        outlined(ctx, 'He', b.end.x, b.end.y - 70 * smooth(0, 2.2, age), '#cfe6ff', 5);
        ctx.restore();
      }
    } else if (b.end.how === 'be') {
      const age = rr - b.end.t;
      if (age < 0.6) {
        const g = ctx.createRadialGradient(b.end.x, b.end.y, 0, b.end.x, b.end.y, 40);
        g.addColorStop(0, `rgba(255,250,220,${(0.9 * (1 - age / 0.6)).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.fillStyle = g;
        ctx.fillRect(b.end.x - 40, b.end.y - 40, 80, 80);
      }
    }
  }
}

export function draw(ctx, S, t) {
  const sh = shapeAt(t);
  const mode = t < (CUE.swaps[0][0] + CUE.swaps[0][1]) / 2 ? 0 : t < (CUE.swaps[1][0] + CUE.swaps[1][1]) / 2 ? 1 : 2;
  const run = CUE.runs[mode], R = S.runs[mode], L = S.layouts[mode];
  const rr = t - run.t0;                       // run time, may be negative or past len
  const e = clamp(rr, 0, run.len);             // the run's clock for decay state

  ctx.clearRect(0, 0, W, H);

  // Container.
  rrect(ctx, BOX.x, BOX.y, BOX.w, BOX.h, sh.r);
  ctx.fillStyle = sh.wall;
  ctx.fill();
  const paper = 1 - sh.k1;
  if (paper > 0) {
    ctx.save();
    ctx.globalAlpha = paper * 0.35;
    ctx.strokeStyle = '#8a6a48';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const f of S.fibres) { ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(f.a) * f.l, f.y + Math.sin(f.a) * f.l); }
    ctx.stroke();
    ctx.globalAlpha = paper;
    const rA = t - CUE.runs[0].t0;
    for (const m of S.runs[0].marks) {
      if (m.t > rA) continue;
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.2);
      g.addColorStop(0, 'rgba(70,24,14,1)');
      g.addColorStop(0.35, 'rgba(110,46,28,0.8)');
      g.addColorStop(1, 'rgba(122,58,39,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  if (sh.k2 > 0) {
    // A sheen across the plated wall.
    ctx.save();
    rrect(ctx, BOX.x, BOX.y, BOX.w, BOX.h, sh.r);
    ctx.clip();
    const g = ctx.createLinearGradient(BOX.x, BOX.y, BOX.x + BOX.w, BOX.y + BOX.h);
    g.addColorStop(0.2, 'rgba(255,240,190,0)');
    g.addColorStop(0.35, `rgba(255,240,190,${(0.45 * sh.k2).toFixed(3)})`);
    g.addColorStop(0.5, 'rgba(255,240,190,0)');
    ctx.fillStyle = g;
    ctx.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    ctx.restore();
  }

  const ix = BOX.x + sh.ww, iy = BOX.y + sh.ww, iw = BOX.w - 2 * sh.ww, ih = BOX.h - 2 * sh.ww;
  const ir = Math.max(4, sh.r - sh.ww);
  rrect(ctx, ix, iy, iw, ih, ir);
  ctx.fillStyle = sh.cham;
  ctx.fill();

  ctx.save();
  rrect(ctx, ix, iy, iw, ih, ir);
  ctx.clip();

  const body = sh.k1 * (1 - sh.k2);
  if (body > 0) {
    const p = (t * 1.1) % 1;
    const beat = Math.exp(-(((p - 0.1) / 0.05) ** 2)) + 0.6 * Math.exp(-(((p - 0.3) / 0.06) ** 2));
    const g = ctx.createRadialGradient(W / 2, BOX.y + BOX.h / 2, 60, W / 2, BOX.y + BOX.h / 2, 760);
    g.addColorStop(0, `rgba(150,40,60,${(0.22 * beat * body).toFixed(3)})`);
    g.addColorStop(1, 'rgba(150,40,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(ix, iy, iw, ih);
  }
  if (mode === 2) {
    const split = R.split.filter(s => s <= rr).length / L.slots.length;
    const g = ctx.createRadialGradient(W / 2, BOX.y + BOX.h / 2, 40, W / 2, BOX.y + BOX.h / 2, 640);
    g.addColorStop(0, `rgba(170,215,255,${(0.32 * split).toFixed(3)})`);
    g.addColorStop(1, 'rgba(170,215,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(ix, iy, iw, ih);
  }
  if (paper > 0) {
    ctx.fillStyle = rgba(COL.vapor, 1);
    for (const m of S.mist) {
      ctx.globalAlpha = m.o * paper;
      ctx.beginPath();
      ctx.arc(m.x, iy + ((m.y0 + t * m.v) % ih), m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawBalls(ctx, S, R, mode, rr, mode === 1 ? COL.wound : COL.vapor);
  ctx.restore();

  // Tiles.
  ctx.font = L.fontStr;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const N = L.slots.length;
  const tiles = L.slots.map((s, i) => tileAt(R.rec[i], s, rr));
  const fis = R.rec.map(r => r.fission);
  const widthOf = i => {
    const tl = tiles[i];
    let w = lerp(L.wOf(tl.prev), L.wOf(tl.cur), tl.p);
    if (fis[i]) w *= 1 - smooth(fis[i].t, fis[i].t + 0.4, rr);
    return w;
  };
  const xs = new Float64Array(N);
  L.rows.forEach(items => layoutRow(L, items, widthOf, xs));

  let po = 0;
  for (const s of L.slots) {
    const i = s.id, tl = tiles[i];
    const decayed = s.te <= e && rr >= 0;
    if (!decayed) po++;
    const since = e - s.te;
    const fill = !decayed ? COL.po : since < 0.35 ? mix(COL.flash, COL.pb, since / 0.35) : COL.pb;
    const glow = !decayed ? 20 : since < 0.35 ? 40 * (1 - since / 0.35) : 0;
    const f = fis[i];

    if (f && rr >= f.t) {
      // Split: the two halves of the tile fly apart and cool.
      const age = rr - f.t, d = fragTravel(age);
      const heat = age < 0.8 ? mix('#fff6d8', '#e2574c', smooth(0, 0.8, age)) : mix('#e2574c', '#9a6f86', smooth(0.8, 3, age));
      for (const side of [-1, 1]) {
        ctx.save();
        rrect(ctx, ix, iy, iw, ih, ir);
        ctx.clip();
        ctx.globalAlpha = 1 - 0.35 * smooth(0.8, 3, age);
        ctx.translate(f.x + f.ax * d * side, s.base + f.ay * d * side);
        ctx.rotate(side * Math.min(age, 3) * 0.6);
        ctx.beginPath();
        ctx.rect(side < 0 ? -f.w : 0, -L.size * 1.2, f.w, L.size * 1.6);
        ctx.clip();
        ctx.shadowColor = 'rgba(255,200,150,0.8)';
        ctx.shadowBlur = 24 * (1 - smooth(0, 0.6, age));
        outlined(ctx, f.str, 0, 0, heat, L.size * 0.1);
        ctx.restore();
      }
      continue;
    }

    const shown = tl.p < 0.5 ? tl.prev : tl.cur;
    if (!shown) continue;
    const sx = Math.max(0.03, Math.abs(Math.cos(Math.PI * tl.p)));
    ctx.save();
    ctx.translate(xs[i], s.base);
    ctx.scale(sx, 1);
    if (glow) { ctx.shadowColor = COL.poGlow; ctx.shadowBlur = glow; }
    outlined(ctx, shown, 0, 0, tl.p < 1 ? mix(COL.flash, mode === 1 ? '#c9a0a8' : COL.po, tl.p) : fill, L.size * 0.1);
    ctx.restore();
  }

  // Counters.
  ctx.save();
  ctx.font = `700 42px ${FONT}`;
  const y = BOX.y + BOX.h + 66;
  ctx.textAlign = 'left';
  if (mode < 2) {
    outlined(ctx, `day ${Math.round(e / HALF_LIFE * DAYS)}`, BOX.x + 6, y, COL.text, 8);
    ctx.textAlign = 'right';
    outlined(ctx, `Po ${po} · Pb ${N - po}`, BOX.x + BOX.w - 6, y, COL.text, 8);
  } else {
    const k = R.split.filter(s => s <= rr).length;
    outlined(ctx, `${Math.round(e * NS_PER_S)} ns`, BOX.x + 6, y, COL.text, 8);
    ctx.textAlign = 'right';
    outlined(ctx, `split ${k} of ${N}`, BOX.x + BOX.w - 6, y, COL.text, 8);
  }
  ctx.restore();
}
