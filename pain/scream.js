(() => {
  'use strict';

  const SDF_N = 192;
  const GLYPH_DISP = 560;
  const CHART_W = 660;
  const CHART_H = 288;
  const PAD_L = 96;
  const PAD_R = 14;
  const PAD_T = 30;
  const PAD_B = 12;
  const FONT_FAMILY = '"Averia Sans Libre", "Segoe UI", "DejaVu Sans", "Liberation Sans", sans-serif';

  const PLACES = [
    'bilabial',
    'labiodental',
    'dental',
    'alveolar',
    'postalveolar',
    'retroflex',
    'palatal',
    'velar',
    'uvular',
    'pharyngeal',
    'glottal'
  ];

  const PLACE_ABBR = [
    'bilab',
    'labdn',
    'dent',
    'alveo',
    'postal',
    'retro',
    'palat',
    'velar',
    'uvul',
    'phary',
    'glott'
  ];

  const MANNERS = [
    'plosive',
    'nasal',
    'trill / tap',
    'fricative',
    'lateral fric.',
    'approximant',
    'open / vocalic',
    'non-pulmonic'
  ];

  // IPA cells indexed by "x,y". Each populated cell holds [voiceless/primary, voiced/secondary?].
  const POPULATED = {
    '0,0': ['p', 'b'],
    '3,0': ['t', 'd'],
    '5,0': ['ʈ', 'ɖ'],
    '6,0': ['c', 'ɟ'],
    '7,0': ['k', 'ɡ'],
    '8,0': ['q', 'ɢ'],
    '10,0': ['ʔ'],

    '0,1': ['m'],
    '1,1': ['ɱ'],
    '3,1': ['n'],
    '5,1': ['ɳ'],
    '6,1': ['ɲ'],
    '7,1': ['ŋ'],
    '8,1': ['ɴ'],

    '0,2': ['ʙ'],
    '1,2': ['ⱱ'],
    '3,2': ['r', 'ɾ'],
    '5,2': ['ɽ'],
    '8,2': ['ʀ'],
    '9,2': ['ʜ', 'ʢ'],

    '0,3': ['ɸ', 'β'],
    '1,3': ['f', 'v'],
    '2,3': ['θ', 'ð'],
    '3,3': ['s', 'z'],
    '4,3': ['ʃ', 'ʒ'],
    '5,3': ['ʂ', 'ʐ'],
    '6,3': ['ç', 'ʝ'],
    '7,3': ['x', 'ɣ'],
    '8,3': ['χ', 'ʁ'],
    '9,3': ['ħ', 'ʕ'],
    '10,3': ['h', 'ɦ'],

    '3,4': ['ɬ', 'ɮ'],

    '1,5': ['ʋ'],
    '3,5': ['ɹ', 'l'],
    '5,5': ['ɻ', 'ɭ'],
    '6,5': ['j', 'ʎ'],
    '7,5': ['ɰ', 'ʟ'],

    '0,6': ['ɶ'],
    '1,6': ['œ'],
    '2,6': ['æ'],
    '3,6': ['ɛ'],
    '4,6': ['ɐ'],
    '5,6': ['ə'],
    '6,6': ['ɯ'],
    '7,6': ['ɤ'],
    '8,6': ['ɔ'],
    '9,6': ['ɑ'],
    '10,6': ['ɒ'],

    '0,7': ['ʘ', 'ɓ'],
    '2,7': ['ǀ'],
    '3,7': ['ǃ', 'ɗ'],
    '4,7': ['ǁ'],
    '6,7': ['ǂ', 'ʄ'],
    '7,7': ['ɠ'],
    '8,7': ['ʛ'],
    '9,7': ['ʡ']
  };

  // Cells shaded as "articulations judged impossible" on the official IPA consonant chart.
  const IMPOSSIBLE_CELLS = {
    '0,4': 'bilabial lateral fricative',
    '1,4': 'labiodental lateral fricative',
    '0,5': 'bilabial lateral approximant',
    '7,2': 'velar trill',
    '9,0': 'pharyngeal plosive',
    '9,1': 'pharyngeal nasal',
    '9,4': 'pharyngeal lateral fricative',
    '10,1': 'glottal nasal',
    '10,2': 'glottal trill',
    '10,4': 'glottal lateral fricative',
    '10,5': 'glottal approximant'
  };

  const CHAR_NAMES = {
    'p': 'voiceless bilabial plosive',
    'b': 'voiced bilabial plosive',
    't': 'voiceless alveolar plosive',
    'd': 'voiced alveolar plosive',
    'ʈ': 'voiceless retroflex plosive',
    'ɖ': 'voiced retroflex plosive',
    'c': 'voiceless palatal plosive',
    'ɟ': 'voiced palatal plosive',
    'k': 'voiceless velar plosive',
    'ɡ': 'voiced velar plosive',
    'q': 'voiceless uvular plosive',
    'ɢ': 'voiced uvular plosive',
    'ʔ': 'glottal stop',
    'm': 'bilabial nasal',
    'ɱ': 'labiodental nasal',
    'n': 'alveolar nasal',
    'ɳ': 'retroflex nasal',
    'ɲ': 'palatal nasal',
    'ŋ': 'velar nasal',
    'ɴ': 'uvular nasal',
    'ʙ': 'bilabial trill',
    'ⱱ': 'labiodental flap',
    'r': 'alveolar trill',
    'ɾ': 'alveolar tap',
    'ɽ': 'retroflex flap',
    'ʀ': 'uvular trill',
    'ʜ': 'voiceless epiglottal fricative',
    'ʢ': 'voiced epiglottal trill',
    'ɸ': 'voiceless bilabial fricative',
    'β': 'voiced bilabial fricative',
    'f': 'voiceless labiodental fricative',
    'v': 'voiced labiodental fricative',
    'θ': 'voiceless dental fricative',
    'ð': 'voiced dental fricative',
    's': 'voiceless alveolar fricative',
    'z': 'voiced alveolar fricative',
    'ʃ': 'voiceless postalveolar fricative',
    'ʒ': 'voiced postalveolar fricative',
    'ʂ': 'voiceless retroflex fricative',
    'ʐ': 'voiced retroflex fricative',
    'ç': 'voiceless palatal fricative',
    'ʝ': 'voiced palatal fricative',
    'x': 'voiceless velar fricative',
    'ɣ': 'voiced velar fricative',
    'χ': 'voiceless uvular fricative',
    'ʁ': 'voiced uvular fricative',
    'ħ': 'voiceless pharyngeal fricative',
    'ʕ': 'voiced pharyngeal fricative',
    'h': 'voiceless glottal fricative',
    'ɦ': 'voiced glottal fricative',
    'ɬ': 'voiceless alveolar lateral fricative',
    'ɮ': 'voiced alveolar lateral fricative',
    'ʋ': 'labiodental approximant',
    'ɹ': 'alveolar approximant',
    'l': 'alveolar lateral approximant',
    'ɻ': 'retroflex approximant',
    'ɭ': 'retroflex lateral approximant',
    'j': 'palatal approximant',
    'ʎ': 'palatal lateral approximant',
    'ɰ': 'velar approximant',
    'ʟ': 'velar lateral approximant',
    'ɶ': 'open front rounded vowel',
    'œ': 'open-mid front rounded vowel',
    'æ': 'near-open front unrounded vowel',
    'ɛ': 'open-mid front unrounded vowel',
    'ɐ': 'near-open central vowel',
    'ə': 'mid central vowel',
    'ɯ': 'close back unrounded vowel',
    'ɤ': 'close-mid back unrounded vowel',
    'ɔ': 'open-mid back rounded vowel',
    'ɑ': 'open back unrounded vowel',
    'ɒ': 'open back rounded vowel',
    'ʘ': 'bilabial click',
    'ɓ': 'voiced bilabial implosive',
    'ǀ': 'dental click',
    'ǃ': 'alveolar click',
    'ɗ': 'voiced alveolar implosive',
    'ǁ': 'alveolar lateral click',
    'ǂ': 'palatoalveolar click',
    'ʄ': 'voiced palatal implosive',
    'ɠ': 'voiced velar implosive',
    'ʛ': 'voiced uvular implosive',
    'ʡ': 'epiglottal plosive'
  };

  // Spacing phonetic modifiers welded into the ink field under strain.
  const DIACRITICS = [
    { char: 'ˤ', label: 'pharyngealized', code: 'U+02E4', anchorX: 0.34, anchorY: -0.32, scale: 0.72 },
    { char: 'ʼ', label: 'ejective', code: 'U+02BC', anchorX: 0.36, anchorY: -0.44, scale: 0.72 },
    { char: '˜', label: 'creaky', code: 'U+02DC', anchorX: 0.0, anchorY: 0.48, scale: 0.85 },
    { char: '˞', label: 'rhotic hook', code: 'U+02DE', anchorX: 0.42, anchorY: 0.04, scale: 0.76 },
    { char: '˚', label: 'devoiced', code: 'U+02DA', anchorX: 0.0, anchorY: 0.48, scale: 0.76 },
    { char: 'ˀ', label: 'glottalized', code: 'U+02C0', anchorX: -0.36, anchorY: -0.42, scale: 0.72 }
  ];

  // Scripted trajectory moving from "chew" (bilabial/dental/alveolar crush) back into impossible pharyngeal/glottal cells.
  const WAYPOINTS = [
    { x: 0.25, y: 0.2, strain: 0.16, dur: 1.5 },
    { x: 2.35, y: 3.1, strain: 0.32, dur: 2.2 },
    { x: 3.55, y: 3.6, strain: 0.46, dur: 2.2 },
    { x: 5.5, y: 2.5, strain: 0.52, dur: 2.1 },
    { x: 7.0, y: 2.0, strain: 0.76, dur: 3.0 },   // velar trill (impossible)
    { x: 9.0, y: 0.0, strain: 0.84, dur: 3.4 },   // pharyngeal plosive (impossible)
    { x: 9.25, y: 1.0, strain: 0.72, dur: 2.8 },  // pharyngeal nasal (impossible)
    { x: 10.0, y: 2.0, strain: 0.90, dur: 3.4 },  // glottal trill (impossible)
    { x: 9.3, y: 4.0, strain: 0.82, dur: 2.9 },   // pharyngeal lateral fric. (impossible)
    { x: 8.6, y: 6.2, strain: 0.64, dur: 2.5 },   // open back roar
    { x: 4.5, y: 6.8, strain: 0.56, dur: 2.4 },   // non-pulmonic click crush
    { x: 0.0, y: 4.0, strain: 0.74, dur: 2.8 }    // bilabial lateral fric. (impossible)
  ];

  const TOTAL_CYCLE = WAYPOINTS.reduce((acc, w) => acc + w.dur, 0);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function smin(a, b, k) {
    if (k <= 0) return a < b ? a : b;
    const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
    return lerp(b, a, h) - k * h * (1 - h);
  }

  function hexCode(ch) {
    return 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
  }

  // Linear-time 1D Felzenszwalb-Huttenlocher squared Euclidean distance transform.
  const INF = 1e12;
  const edtV = new Int32Array(SDF_N);
  const edtZ = new Float64Array(SDF_N + 1);

  function edt1d(f, d, n) {
    let k = 0;
    edtV[0] = 0;
    edtZ[0] = -INF;
    edtZ[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[edtV[k]] + edtV[k] * edtV[k])) / (2 * q - 2 * edtV[k]);
      while (s <= edtZ[k]) {
        k--;
        s = ((f[q] + q * q) - (f[edtV[k]] + edtV[k] * edtV[k])) / (2 * q - 2 * edtV[k]);
      }
      k++;
      edtV[k] = q;
      edtZ[k] = s;
      edtZ[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (edtZ[k + 1] < q) k++;
      const dx = q - edtV[k];
      d[q] = dx * dx + f[edtV[k]];
    }
  }

  const colBuf = new Float64Array(SDF_N);
  const colOut = new Float64Array(SDF_N);
  const rowBuf = new Float64Array(SDF_N);
  const rowOut = new Float64Array(SDF_N);

  function edt2d(grid, n) {
    for (let x = 0; x < n; x++) {
      for (let y = 0; y < n; y++) colBuf[y] = grid[y * n + x];
      edt1d(colBuf, colOut, n);
      for (let y = 0; y < n; y++) grid[y * n + x] = colOut[y];
    }
    for (let y = 0; y < n; y++) {
      const off = y * n;
      for (let x = 0; x < n; x++) rowBuf[x] = grid[off + x];
      edt1d(rowBuf, rowOut, n);
      for (let x = 0; x < n; x++) grid[off + x] = rowOut[x];
    }
  }

  const sdfOffscreen = document.createElement('canvas');
  sdfOffscreen.width = SDF_N;
  sdfOffscreen.height = SDF_N;
  const sdfCtx = sdfOffscreen.getContext('2d', { willReadFrequently: true });
  const sdfCache = new Map();
  const outGrid = new Float64Array(SDF_N * SDF_N);
  const inGrid = new Float64Array(SDF_N * SDF_N);

  function buildGlyphSDF(ch) {
    if (sdfCache.has(ch)) return sdfCache.get(ch);

    const fontPx = 122;
    const baseLineY = 120;
    sdfCtx.clearRect(0, 0, SDF_N, SDF_N);
    sdfCtx.font = `700 ${fontPx}px ${FONT_FAMILY}`;
    sdfCtx.fillStyle = '#cbe9b3';
    sdfCtx.textAlign = 'left';
    sdfCtx.textBaseline = 'alphabetic';

    const m = sdfCtx.measureText(ch);
    const left = m.actualBoundingBoxLeft ?? 0;
    const right = m.actualBoundingBoxRight ?? m.width;
    const asc = m.actualBoundingBoxAscent ?? fontPx * 0.7;
    const desc = m.actualBoundingBoxDescent ?? fontPx * 0.22;
    const inkW = Math.max(1, left + right);
    const inkH = Math.max(1, asc + desc);

    // Scale down only if a fallback glyph overflows the interior safe frame.
    const maxBox = SDF_N - 44;
    const fitScale = Math.min(1, maxBox / inkW, maxBox / inkH);
    const drawSize = fontPx * fitScale;
    sdfCtx.font = `700 ${drawSize}px ${FONT_FAMILY}`;

    const m2 = sdfCtx.measureText(ch);
    const l2 = m2.actualBoundingBoxLeft ?? 0;
    const r2 = m2.actualBoundingBoxRight ?? m2.width;
    const a2 = m2.actualBoundingBoxAscent ?? drawSize * 0.7;
    const d2 = m2.actualBoundingBoxDescent ?? drawSize * 0.22;
    const xPos = SDF_N * 0.5 - (r2 - l2) * 0.5;

    // Blend typographic baseline with centered vertical framing so tall clicks and descenders remain intact.
    const baselineCentered = SDF_N * 0.5 + (a2 - d2) * 0.5;
    let yPos = lerp(baseLineY, baselineCentered, 0.42);
    const topY = yPos - a2;
    const botY = yPos + d2;
    if (topY < 18) yPos += 18 - topY;
    if (botY > SDF_N - 18) yPos -= botY - (SDF_N - 18);

    sdfCtx.fillText(ch, xPos, yPos);
    const pixels = sdfCtx.getImageData(0, 0, SDF_N, SDF_N).data;

    let inkPixels = 0;
    for (let i = 0; i < SDF_N * SDF_N; i++) {
      const a = pixels[i * 4 + 3];
      const on = a >= 128;
      if (on) inkPixels++;
      outGrid[i] = on ? 0 : INF;
      inGrid[i] = on ? INF : 0;
    }

    edt2d(outGrid, SDF_N);
    edt2d(inGrid, SDF_N);

    const field = new Float32Array(SDF_N * SDF_N);
    for (let i = 0; i < SDF_N * SDF_N; i++) {
      const a = pixels[i * 4 + 3];
      // Anti-aliased subpixel correction around the 50% ink edge keeps strokes crisp.
      const sub = (a / 255 - 0.5) * 0.65;
      field[i] = Math.sqrt(outGrid[i]) - Math.sqrt(inGrid[i]) - sub;
    }

    const entry = { char: ch, field, inkPixels };
    sdfCache.set(ch, entry);
    return entry;
  }

  function sampleSDF(field, ux, vy) {
    // Map normalized [-1, 1]^2 coordinates to [0, SDF_N - 1].
    const px = clamp((ux * 0.5 + 0.5) * (SDF_N - 1), 0, SDF_N - 1.001);
    const py = clamp((vy * 0.5 + 0.5) * (SDF_N - 1), 0, SDF_N - 1.001);
    const x0 = px | 0;
    const y0 = py | 0;
    const fx = px - x0;
    const fy = py - y0;
    const i00 = y0 * SDF_N + x0;
    const a = field[i00];
    const b = field[i00 + 1];
    const c = field[i00 + SDF_N];
    const d = field[i00 + SDF_N + 1];
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  }

  // Build flat donor list for quick spatial neighborhood queries.
  const CELL_LIST = [];
  for (const key of Object.keys(POPULATED)) {
    const [cx, cy] = key.split(',').map(Number);
    CELL_LIST.push({ x: cx, y: cy, chars: POPULATED[key] });
  }

  function pickCellGlyph(cell, strain, x, y) {
    if (cell.chars.length === 1) return cell.chars[0];
    // High strain or odd place-manner parity leans into voiced/ejective counterpart.
    const bias = clamp(strain * 0.85 + 0.25 * Math.sin(x * 1.3 + y * 1.9), 0, 1);
    return bias > 0.52 ? cell.chars[1] : cell.chars[0];
  }

  function findNeighborhood(x, y, strain) {
    const scored = [];
    for (const c of CELL_LIST) {
      const dx = x - c.x;
      const dy = (y - c.y) * 1.18;
      const dist = Math.hypot(dx, dy);
      scored.push({ cell: c, dist, char: pickCellGlyph(c, strain, x, y) });
    }
    scored.sort((a, b) => a.dist - b.dist);

    const nearest = scored[0];
    if (nearest.dist < 0.025 && strain <= 0.04) {
      return [{
        char: nearest.cell.chars[0],
        x: nearest.cell.x,
        y: nearest.cell.y,
        dist: nearest.dist,
        weight: 1
      }];
    }

    const top = scored.slice(0, 3);
    const sigma = 0.72;
    let sum = 0;
    const weights = top.map((item) => {
      const w = Math.exp(-(item.dist * item.dist) / (2 * sigma * sigma));
      sum += w;
      return w;
    });
    return top.map((item, idx) => ({
      char: item.char,
      x: item.cell.x,
      y: item.cell.y,
      dist: item.dist,
      weight: weights[idx] / (sum || 1)
    }));
  }

  function checkImpossibleCell(x, y) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const key = `${rx},${ry}`;
    if (IMPOSSIBLE_CELLS[key] && Math.abs(x - rx) < 0.44 && Math.abs(y - ry) < 0.44) {
      return { key, label: IMPOSSIBLE_CELLS[key], rx, ry };
    }
    return null;
  }

  // Synthesized SDF buffer and upsampling LUT for crisp 560x560 rendering.
  const outField = new Float32Array(SDF_N * SDF_N);
  const ccVisited = new Uint8Array(SDF_N * SDF_N);
  const ccQueue = new Int32Array(SDF_N * SDF_N);

  function countConnectedComponents() {
    ccVisited.fill(0);
    let count = 0;
    for (let i = 0; i < SDF_N * SDF_N; i++) {
      if (outField[i] > 0 || ccVisited[i]) continue;
      count++;
      let head = 0;
      let tail = 0;
      ccQueue[tail++] = i;
      ccVisited[i] = 1;
      while (head < tail) {
        const cur = ccQueue[head++];
        const cx = cur % SDF_N;
        const cy = (cur / SDF_N) | 0;
        if (cx > 0) {
          const n = cur - 1;
          if (!ccVisited[n] && outField[n] <= 0) { ccVisited[n] = 1; ccQueue[tail++] = n; }
        }
        if (cx + 1 < SDF_N) {
          const n = cur + 1;
          if (!ccVisited[n] && outField[n] <= 0) { ccVisited[n] = 1; ccQueue[tail++] = n; }
        }
        if (cy > 0) {
          const n = cur - SDF_N;
          if (!ccVisited[n] && outField[n] <= 0) { ccVisited[n] = 1; ccQueue[tail++] = n; }
        }
        if (cy + 1 < SDF_N) {
          const n = cur + SDF_N;
          if (!ccVisited[n] && outField[n] <= 0) { ccVisited[n] = 1; ccQueue[tail++] = n; }
        }
      }
    }
    return count;
  }
  const glyphCanvas = document.getElementById('glyph-canvas');
  const glyphCtx = glyphCanvas.getContext('2d');
  const glyphImg = glyphCtx.createImageData(GLYPH_DISP, GLYPH_DISP);
  const glyphPixels = glyphImg.data;

  const lutX0 = new Int32Array(GLYPH_DISP);
  const lutFx = new Float32Array(GLYPH_DISP);
  const lutY0 = new Int32Array(GLYPH_DISP);
  const lutFy = new Float32Array(GLYPH_DISP);
  for (let i = 0; i < GLYPH_DISP; i++) {
    const p = (i / (GLYPH_DISP - 1)) * (SDF_N - 1);
    const idx = Math.min(SDF_N - 2, p | 0);
    lutX0[i] = idx;
    lutFx[i] = p - idx;
    lutY0[i] = idx;
    lutFy[i] = p - idx;
  }

  const chartCanvas = document.getElementById('chart-canvas');
  const chartCtx = chartCanvas.getContext('2d');

  const coordLineEl = document.getElementById('coord-line');
  const statusLineEl = document.getElementById('status-line');
  const pauseBtn = document.getElementById('pause-btn');
  const recutBtn = document.getElementById('recut-btn');
  const strainSlider = document.getElementById('strain-slider');
  const strainValue = document.getElementById('strain-value');

  // Parse query params for reproducible inspection (?seed=, ?x=, ?y=, ?strain=, ?t=).
  const params = new URLSearchParams(location.search);
  const hasExplicitPos = params.has('x') || params.has('y');
  const hasExplicitStrain = params.has('strain');
  const hasExplicitT = params.has('t');
  const seedParam = Number(params.get('seed'));
  const baseSeed = Number.isFinite(seedParam) && seedParam !== 0
    ? (seedParam >>> 0)
    : ((crypto.getRandomValues(new Uint32Array(1))[0] >>> 0) || 0x9E3779B9);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    seed: baseSeed,
    x: hasExplicitPos ? clamp(Number(params.get('x')) || 0, 0, 10) : 9.0,
    y: hasExplicitPos ? clamp(Number(params.get('y')) || 0, 0, 7) : 0.0,
    vx: 0.35,
    vy: 0.15,
    strain: hasExplicitStrain ? clamp(Number(params.get('strain')) || 0, 0, 1) : (reducedMotion ? 0.68 : 0.42),
    t: hasExplicitT ? (Number(params.get('t')) || 0) : 0,
    paused: hasExplicitPos || reducedMotion,
    manualStrain: hasExplicitStrain,
    seam: {
      angle: 0.58,
      offset: 0.0,
      shear: 0.16,
      curl: 0.34,
      waveAmp: 0.08,
      modIndex: 0
    },
    trail: []
  };

  function rollSeam(seedVal) {
    const rng = mulberry32(seedVal);
    state.seam.angle = (rng() - 0.5) * Math.PI * 1.75;
    state.seam.offset = (rng() - 0.5) * 0.24;
    state.seam.shear = (rng() * 0.22 + 0.08) * (rng() < 0.5 ? -1 : 1);
    state.seam.curl = (rng() * 0.45 + 0.15) * (rng() < 0.5 ? -1 : 1);
    state.seam.waveAmp = 0.04 + rng() * 0.08;
    state.seam.modIndex = Math.floor(rng() * DIACRITICS.length);
  }
  rollSeam(state.seed);

  function evaluateWaypointAt(timeSec) {
    const tMod = ((timeSec % TOTAL_CYCLE) + TOTAL_CYCLE) % TOTAL_CYCLE;
    let acc = 0;
    let segIdx = 0;
    for (let i = 0; i < WAYPOINTS.length; i++) {
      if (tMod < acc + WAYPOINTS[i].dur) {
        segIdx = i;
        break;
      }
      acc += WAYPOINTS[i].dur;
    }
    const p0 = WAYPOINTS[(segIdx - 1 + WAYPOINTS.length) % WAYPOINTS.length];
    const p1 = WAYPOINTS[segIdx];
    const p2 = WAYPOINTS[(segIdx + 1) % WAYPOINTS.length];
    const p3 = WAYPOINTS[(segIdx + 2) % WAYPOINTS.length];
    const localU = (tMod - acc) / p1.dur;
    // Ease-in-out with a dwell plateau around the waypoint target.
    const u = smoothstep(0.06, 0.94, localU);
    const u2 = u * u;
    const u3 = u2 * u;

    const catmull = (a, b, c, d) =>
      0.5 * (
        (2 * b) +
        (-a + c) * u +
        (2 * a - 5 * b + 4 * c - d) * u2 +
        (-a + 3 * b - 3 * c + d) * u3
      );

    const x = clamp(catmull(p0.x, p1.x, p2.x, p3.x), 0, 10);
    const y = clamp(catmull(p0.y, p1.y, p2.y, p3.y), 0, 7);
    const strain = clamp(catmull(p0.strain, p1.strain, p2.strain, p3.strain), 0, 1);

    const eps = 0.05;
    const du = 0.5 * (
      (-p0.x + p2.x) +
      2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u +
      3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u2
    );
    const dv = 0.5 * (
      (-p0.y + p2.y) +
      2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u +
      3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u2
    );
    return { x, y, strain, vx: du / (p1.dur + eps), vy: dv / (p1.dur + eps) };
  }

  function synthesizeGlyphField() {
    const donors = findNeighborhood(state.x, state.y, state.strain);
    const impossible = checkImpossibleCell(state.x, state.y);
    const sdfs = donors.map((d) => buildGlyphSDF(d.char));

    const isPure = donors.length === 1 && state.strain <= 0.04;
    if (isPure) {
      outField.set(sdfs[0].field);
      return { donors, impossible, mod: null };
    }

    const dA = sdfs[0].field;
    const dB = (sdfs[1] || sdfs[0]).field;
    const dC = (sdfs[2] || sdfs[1] || sdfs[0]).field;
    const wA = donors[0].weight;
    const wB = donors[1] ? donors[1].weight : 0;
    const wC = donors[2] ? donors[2].weight : 0;

    // Interstitial drive determines how aggressively cut-and-graft and curl apply.
    const interstitial = impossible ? 1.0 : clamp(donors[0].dist / 0.58, 0, 1);
    const mutateDrive = clamp(Math.max(interstitial, state.strain * 0.88), 0, 1);

    const cosT = Math.cos(state.seam.angle);
    const sinT = Math.sin(state.seam.angle);
    const cutShift = (0.5 - wB / (wA + wB + 1e-6)) * 0.85 + state.seam.offset * (0.4 + 0.6 * mutateDrive);
    const shear = state.seam.shear * mutateDrive;
    const waveAmp = state.seam.waveAmp * mutateDrive;

    // Pull & curl parameters aligned with fieldtype/field.js Gaussian falloffs.
    const velMag = Math.hypot(state.vx, state.vy) || 0.001;
    const pullDirX = state.vx / velMag;
    const pullDirY = state.vy / velMag;
    const pullStrength = (0.04 + 0.14 * state.strain) * mutateDrive;
    const curlAngle = state.seam.curl * (0.25 + 0.95 * state.strain) * mutateDrive;
    const warpRadiusSq = 0.58 * 0.58;

    const useDiacritic = state.strain > 0.38;
    const mod = useDiacritic ? DIACRITICS[state.seam.modIndex] : null;
    const modSDF = mod ? buildGlyphSDF(mod.char).field : null;
    const modStrength = useDiacritic ? clamp((state.strain - 0.38) / 0.3, 0, 1) : 0;

    const biphonAmp = state.strain > 0.50 ? ((state.strain - 0.50) / 0.50) * 2.1 : 0;
    const splitEcho = state.strain > 0.72 ? clamp((state.strain - 0.72) / 0.28, 0, 1) : 0;
    const weldRadius = 1.6 + 2.1 * mutateDrive;

    for (let py = 0; py < SDF_N; py++) {
      const v0 = (py / (SDF_N - 1)) * 2 - 1;
      const rowOff = py * SDF_N;
      for (let px = 0; px < SDF_N; px++) {
        const u0 = (px / (SDF_N - 1)) * 2 - 1;

        // Backward coordinate warps: pull + curl.
        let qu = u0;
        let qv = v0;
        if (mutateDrive > 0.02) {
          const r2 = qu * qu + qv * qv;
          const g = Math.exp(-r2 / warpRadiusSq);
          qu -= pullDirX * pullStrength * g;
          qv -= pullDirY * pullStrength * g;

          const ang = -curlAngle * g;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const rx = ca * qu - sa * qv;
          const ry = sa * qu + ca * qv;
          qu = rx;
          qv = ry;
        }

        // Anatomical cut seam across the letter body.
        const seamProj = qu * cosT + qv * sinT;
        const seamPerp = qu * sinT - qv * cosT;
        const sCoord = seamProj - cutShift + waveAmp * Math.sin(4.1 * seamPerp);

        const sA = sampleSDF(dA, qu, qv);
        const sB = sampleSDF(dB, qu - shear * sinT, qv + shear * cosT);
        const sC = wC > 0.02 ? sampleSDF(dC, qu, qv) : sB;

        const alpha = smoothstep(-0.18, 0.18, sCoord);
        let dGraft = lerp(sA, sB, alpha);

        // Smooth-minimum weld strictly along the seam preserves internal counters elsewhere.
        const seamMask = Math.exp(-(sCoord * sCoord) / (2 * 0.14 * 0.14));
        const welded = smin(sA, sB, weldRadius);
        dGraft = lerp(dGraft, welded, seamMask * (0.4 + 0.45 * mutateDrive));

        // Subtle continuous SDF neighborhood blend keeps both donor contours recognizable without blobbing.
        const dLin = wA * sA + wB * sB + wC * sC;
        let d = lerp(dGraft, dLin, 0.24);

        // Weld phonetic modifier mark into the body at elevated strain.
        if (modSDF && modStrength > 0.02) {
          const mu = (qu - mod.anchorX) / mod.scale;
          const mv = (qv - mod.anchorY) / mod.scale;
          if (Math.abs(mu) <= 1.0 && Math.abs(mv) <= 1.0) {
            const dMod = sampleSDF(modSDF, mu, mv) * mod.scale + (1 - modStrength) * 5.0;
            d = smin(d, dMod, 1.8 * modStrength + 0.5);
          }
        }

        // Nonlinear vocal-fold biphonation ripple and outer subharmonic contour echo.
        if (biphonAmp > 0.02) {
          const beat = Math.sin(14.0 * qu + 10.0 * qv + state.t * 1.6) * Math.exp(-(d * d) / 22.0);
          d += biphonAmp * beat * 0.65;
        }
        if (splitEcho > 0.02) {
          const outerEcho = Math.abs(d - 4.4) - 0.9;
          d = lerp(d, Math.min(d, outerEcho), splitEcho * 0.62);
        }

        outField[rowOff + px] = d;
      }
    }

    return { donors, impossible, mod };
  }

  function renderGlyphPixels() {
    // Ink: #cbe9b3 (203, 233, 179), shifted gently toward warm bone/amber under peak strain.
    // Ground: transparent over the frame radial gradient, or solid deep plum pixels with alpha.
    const strainWarm = clamp((state.strain - 0.45) / 0.55, 0, 1);
    const inkR = Math.round(lerp(203, 232, strainWarm * 0.55));
    const inkG = Math.round(lerp(233, 212, strainWarm * 0.45));
    const inkB = Math.round(lerp(179, 148, strainWarm * 0.55));
    const glowR = 242;
    const glowG = 92;
    const glowB = 60;

    let inkCount = 0;
    const aaScale = 0.58; // smooth anti-aliased edge in SDF pixel units

    for (let y = 0; y < GLYPH_DISP; y++) {
      const y0 = lutY0[y];
      const fy = lutFy[y];
      const row0 = y0 * SDF_N;
      const row1 = row0 + SDF_N;
      const outRow = y * GLYPH_DISP * 4;

      for (let x = 0; x < GLYPH_DISP; x++) {
        const x0 = lutX0[x];
        const fx = lutFx[x];
        const a = outField[row0 + x0];
        const b = outField[row0 + x0 + 1];
        const c = outField[row1 + x0];
        const d = outField[row1 + x0 + 1];
        const dist = (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;

        const cov = clamp(0.5 - dist / aaScale, 0, 1);
        const idx = outRow + x * 4;
        if (cov > 0.5) inkCount++;

        if (cov > 0.004) {
          glyphPixels[idx] = inkR;
          glyphPixels[idx + 1] = inkG;
          glyphPixels[idx + 2] = inkB;
          glyphPixels[idx + 3] = Math.round(cov * 255);
        } else if (strainWarm > 0.15 && dist > 0 && dist < 4.5) {
          const halo = (1 - dist / 4.5) * strainWarm * 0.22;
          glyphPixels[idx] = glowR;
          glyphPixels[idx + 1] = glowG;
          glyphPixels[idx + 2] = glowB;
          glyphPixels[idx + 3] = Math.round(halo * 255);
        } else {
          glyphPixels[idx + 3] = 0;
        }
      }
    }

    glyphCtx.putImageData(glyphImg, 0, 0);
    return inkCount / (GLYPH_DISP * GLYPH_DISP);
  }

  function renderChart(donors, impossible) {
    const cw = CHART_W;
    const ch = CHART_H;
    const cellW = (cw - PAD_L - PAD_R) / PLACES.length;
    const cellH = (ch - PAD_T - PAD_B) / MANNERS.length;

    chartCtx.fillStyle = '#2b0922';
    chartCtx.fillRect(0, 0, cw, ch);

    // Column headers (Place)
    chartCtx.font = `700 11px ${FONT_FAMILY}`;
    chartCtx.textAlign = 'center';
    chartCtx.textBaseline = 'middle';
    for (let ix = 0; ix < PLACES.length; ix++) {
      const cx = PAD_L + (ix + 0.5) * cellW;
      chartCtx.fillStyle = Math.round(state.x) === ix ? '#e0bf6c' : '#b798c4';
      chartCtx.fillText(PLACE_ABBR[ix], cx, PAD_T * 0.55);
    }

    // Row headers (Manner)
    chartCtx.font = `700 11px ${FONT_FAMILY}`;
    chartCtx.textAlign = 'right';
    for (let iy = 0; iy < MANNERS.length; iy++) {
      const cy = PAD_T + (iy + 0.5) * cellH;
      chartCtx.fillStyle = Math.round(state.y) === iy ? '#e0bf6c' : '#b798c4';
      chartCtx.fillText(MANNERS[iy], PAD_L - 8, cy);
    }

    // Grid cells: impossible shading vs empty unencoded gaps vs populated IPA symbols.
    const donorSet = new Set(donors.map((d) => `${d.x},${d.y}`));

    for (let iy = 0; iy < MANNERS.length; iy++) {
      for (let ix = 0; ix < PLACES.length; ix++) {
        const key = `${ix},${iy}`;
        const rx = PAD_L + ix * cellW;
        const ry = PAD_T + iy * cellH;
        const isImp = Boolean(IMPOSSIBLE_CELLS[key]);
        const chars = POPULATED[key];

        if (isImp) {
          chartCtx.fillStyle = 'rgba(242, 92, 60, 0.14)';
          chartCtx.fillRect(rx + 1, ry + 1, cellW - 2, cellH - 2);
          chartCtx.save();
          chartCtx.beginPath();
          chartCtx.rect(rx + 1, ry + 1, cellW - 2, cellH - 2);
          chartCtx.clip();
          chartCtx.strokeStyle = 'rgba(242, 92, 60, 0.34)';
          chartCtx.lineWidth = 1;
          for (let d = -cellH; d < cellW + cellH; d += 6) {
            chartCtx.beginPath();
            chartCtx.moveTo(rx + d, ry + cellH);
            chartCtx.lineTo(rx + d + cellH, ry);
            chartCtx.stroke();
          }
          chartCtx.restore();
        } else if (chars) {
          chartCtx.fillStyle = donorSet.has(key)
            ? 'rgba(203, 233, 179, 0.13)'
            : 'rgba(89, 22, 72, 0.34)';
          chartCtx.fillRect(rx + 1, ry + 1, cellW - 2, cellH - 2);
        } else {
          chartCtx.fillStyle = 'rgba(43, 9, 34, 0.65)';
          chartCtx.fillRect(rx + 1, ry + 1, cellW - 2, cellH - 2);
        }

        chartCtx.strokeStyle = 'rgba(130, 50, 108, 0.35)';
        chartCtx.lineWidth = 1;
        chartCtx.strokeRect(rx + 0.5, ry + 0.5, cellW - 1, cellH - 1);

        if (chars) {
          chartCtx.font = `${donorSet.has(key) ? '700' : '400'} 15px ${FONT_FAMILY}`;
          chartCtx.textAlign = 'center';
          chartCtx.textBaseline = 'middle';
          chartCtx.fillStyle = donorSet.has(key) ? '#cbe9b3' : 'rgba(203, 233, 179, 0.68)';
          chartCtx.fillText(chars.join(' '), rx + cellW * 0.5, ry + cellH * 0.5 + 1);
        }
      }
    }

    const toChartX = (gx) => PAD_L + (gx + 0.5) * cellW;
    const toChartY = (gy) => PAD_T + (gy + 0.5) * cellH;
    const lx = toChartX(state.x);
    const ly = toChartY(state.y);

    // Donor graft lines linking active codepoints to current articulatory locus.
    for (const d of donors) {
      chartCtx.beginPath();
      chartCtx.moveTo(lx, ly);
      chartCtx.lineTo(toChartX(d.x), toChartY(d.y));
      chartCtx.strokeStyle = `rgba(224, 191, 108, ${(0.25 + 0.65 * d.weight).toFixed(2)})`;
      chartCtx.lineWidth = 1 + 1.8 * d.weight;
      chartCtx.stroke();
    }

    // Motion trail.
    if (state.trail.length > 1) {
      for (let i = 1; i < state.trail.length; i++) {
        const p0 = state.trail[i - 1];
        const p1 = state.trail[i];
        const a = (i / state.trail.length) * 0.45;
        chartCtx.beginPath();
        chartCtx.moveTo(toChartX(p0.x), toChartY(p0.y));
        chartCtx.lineTo(toChartX(p1.x), toChartY(p1.y));
        chartCtx.strokeStyle = `rgba(203, 233, 179, ${a.toFixed(2)})`;
        chartCtx.lineWidth = 1.5;
        chartCtx.stroke();
      }
    }

    // Locus marker.
    const pulseR = 5.5 + state.strain * 4.5;
    chartCtx.beginPath();
    chartCtx.arc(lx, ly, pulseR, 0, Math.PI * 2);
    chartCtx.fillStyle = impossible ? 'rgba(242, 92, 60, 0.28)' : 'rgba(224, 191, 108, 0.22)';
    chartCtx.fill();

    chartCtx.beginPath();
    chartCtx.arc(lx, ly, 4.2, 0, Math.PI * 2);
    chartCtx.fillStyle = impossible ? '#f25c3c' : '#e0bf6c';
    chartCtx.fill();
    chartCtx.strokeStyle = '#2b0922';
    chartCtx.lineWidth = 1.5;
    chartCtx.stroke();
  }

  function describeAxis(val, labels) {
    const lo = Math.floor(val);
    const hi = Math.min(labels.length - 1, Math.ceil(val));
    const frac = val - lo;
    if (frac < 0.18 || lo === hi) return labels[lo];
    if (frac > 0.82) return labels[hi];
    return `${labels[lo]} to ${labels[hi]}`;
  }

  function updateReadout(donors, impossible, mod, inkCoverage, connectedComponents) {
    const placeText = describeAxis(state.x, PLACES);
    const mannerText = describeAxis(state.y, MANNERS);
    coordLineEl.textContent = `${placeText} · ${mannerText}`;

    const modTag = mod ? ` + ${mod.code} ${mod.char}` : '';
    const donorSummary = donors
      .map((d) => `${hexCode(d.char)} ${d.char} (${d.weight.toFixed(2)})`)
      .join(' × ');

    if (donors.length === 1 && state.strain <= 0.04) {
      const ch = donors[0].char;
      statusLineEl.textContent = `${hexCode(ch)} ${ch}: ${CHAR_NAMES[ch] || 'IPA character'}`;
      statusLineEl.classList.remove('is-impossible');
    } else if (impossible) {
      statusLineEl.textContent = `IPA impossible cell (${impossible.label}): no Unicode codepoint. Grafted from ${donorSummary}${modTag}`;
      statusLineEl.classList.add('is-impossible');
    } else {
      statusLineEl.textContent = `Between codepoints (no UTC slot): ${donorSummary}${modTag}`;
      statusLineEl.classList.remove('is-impossible');
    }

    window.__screamState = {
      x: +state.x.toFixed(4),
      y: +state.y.toFixed(4),
      strain: +state.strain.toFixed(4),
      paused: state.paused,
      seed: state.seed,
      seamAngle: +state.seam.angle.toFixed(4),
      inImpossibleCell: Boolean(impossible),
      impossibleLabel: impossible ? impossible.label : null,
      donors: donors.map((d) => ({
        char: d.char,
        codepoint: hexCode(d.char),
        weight: +d.weight.toFixed(4)
      })),
      modifier: mod ? { char: mod.char, codepoint: mod.code, label: mod.label } : null,
      inkCoverage: +inkCoverage.toFixed(4),
      connectedComponents,
      readout: {
        coord: coordLineEl.textContent,
        status: statusLineEl.textContent
      }
    };
  }

  function syncControls() {
    pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
    pauseBtn.setAttribute('aria-pressed', String(state.paused));
    const pct = Math.round(state.strain * 100);
    strainSlider.value = String(pct);
    strainValue.textContent = state.strain.toFixed(2);
  }

  function renderFrame() {
    const { donors, impossible, mod } = synthesizeGlyphField();
    const inkCoverage = renderGlyphPixels();
    const connectedComponents = countConnectedComponents();
    renderChart(donors, impossible);
    updateReadout(donors, impossible, mod, inkCoverage, connectedComponents);
    syncControls();
  }

  // Pointer interactions on chart and glyph stage.
  let chartDragging = false;
  function chartPosFromEvent(ev) {
    const rect = chartCanvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * CHART_W;
    const py = ((ev.clientY - rect.top) / rect.height) * CHART_H;
    const cellW = (CHART_W - PAD_L - PAD_R) / PLACES.length;
    const cellH = (CHART_H - PAD_T - PAD_B) / MANNERS.length;
    const gx = clamp((px - PAD_L) / cellW - 0.5, 0, PLACES.length - 1);
    const gy = clamp((py - PAD_T) / cellH - 0.5, 0, MANNERS.length - 1);
    return { gx, gy };
  }

  chartCanvas.addEventListener('pointerdown', (ev) => {
    chartDragging = true;
    chartCanvas.setPointerCapture(ev.pointerId);
    state.paused = true;
    const { gx, gy } = chartPosFromEvent(ev);
    state.vx = gx - state.x || 0.2;
    state.vy = gy - state.y || 0.1;
    state.x = gx;
    state.y = gy;
    state.trail.push({ x: gx, y: gy });
    if (state.trail.length > 48) state.trail.shift();
    renderFrame();
  });

  chartCanvas.addEventListener('pointermove', (ev) => {
    if (!chartDragging) return;
    const { gx, gy } = chartPosFromEvent(ev);
    state.vx = gx - state.x || state.vx;
    state.vy = gy - state.y || state.vy;
    state.x = gx;
    state.y = gy;
    state.trail.push({ x: gx, y: gy });
    if (state.trail.length > 48) state.trail.shift();
    renderFrame();
  });

  chartCanvas.addEventListener('pointerup', () => { chartDragging = false; });
  chartCanvas.addEventListener('pointercancel', () => { chartDragging = false; });

  // Dragging directly on the glyph stage steers articulatory place (x) and vocal strain (y).
  let glyphDragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;

  glyphCanvas.addEventListener('pointerdown', (ev) => {
    glyphDragging = true;
    lastPtrX = ev.clientX;
    lastPtrY = ev.clientY;
    glyphCanvas.setPointerCapture(ev.pointerId);
    state.paused = true;
    state.manualStrain = true;
    syncControls();
  });

  glyphCanvas.addEventListener('pointermove', (ev) => {
    if (!glyphDragging) return;
    const dx = ev.clientX - lastPtrX;
    const dy = ev.clientY - lastPtrY;
    lastPtrX = ev.clientX;
    lastPtrY = ev.clientY;
    state.vx = dx * 0.05;
    state.vy = dy * 0.05;
    state.x = clamp(state.x + dx * 0.025, 0, 10);
    state.y = clamp(state.y + dy * 0.014, 0, 7);
    state.strain = clamp(state.strain - dy * 0.004, 0, 1);
    state.trail.push({ x: state.x, y: state.y });
    if (state.trail.length > 48) state.trail.shift();
    renderFrame();
  });

  glyphCanvas.addEventListener('pointerup', () => { glyphDragging = false; });
  glyphCanvas.addEventListener('pointercancel', () => { glyphDragging = false; });

  pauseBtn.addEventListener('click', () => {
    state.paused = !state.paused;
    if (!state.paused) {
      state.manualStrain = false;
      lastStamp = performance.now();
    }
    renderFrame();
  });

  recutBtn.addEventListener('click', () => {
    state.seed = (state.seed + 0x9E3779B9) >>> 0;
    rollSeam(state.seed);
    renderFrame();
  });

  strainSlider.addEventListener('input', () => {
    state.manualStrain = true;
    state.strain = Number(strainSlider.value) / 100;
    renderFrame();
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Space' && ev.target === document.body) {
      ev.preventDefault();
      pauseBtn.click();
    }
  });

  let lastStamp = performance.now();
  let lastTrailAdd = 0;

  function tick(now) {
    const dt = Math.min(0.1, (now - lastStamp) / 1000);
    lastStamp = now;

    if (!state.paused) {
      state.t += dt;
      const wp = evaluateWaypointAt(state.t);
      state.x = wp.x;
      state.y = wp.y;
      state.vx = wp.vx;
      state.vy = wp.vy;
      if (!state.manualStrain) {
        state.strain = wp.strain;
      }
      if (now - lastTrailAdd > 90) {
        lastTrailAdd = now;
        state.trail.push({ x: state.x, y: state.y });
        if (state.trail.length > 48) state.trail.shift();
      }
      renderFrame();
    }

    requestAnimationFrame(tick);
  }

  async function init() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.all([
          document.fonts.load(`700 122px "Averia Sans Libre"`),
          document.fonts.load(`400 16px "Averia Sans Libre"`),
          document.fonts.ready
        ]);
      } catch {
        // Proceed with system fallback metrics if font fetch fails offline.
      }
    }

    if (!hasExplicitPos && (!reducedMotion || hasExplicitT)) {
      const wp = evaluateWaypointAt(state.t);
      state.x = wp.x;
      state.y = wp.y;
      state.vx = wp.vx;
      state.vy = wp.vy;
      if (!hasExplicitStrain) {
        state.strain = wp.strain;
      }
    }

    renderFrame();
    lastStamp = performance.now();
    requestAnimationFrame(tick);
  }

  init();
})();
