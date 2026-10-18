// Sound for polonium-reel, rendered from the same event list the picture uses, so
// preview and export hear the same thing. Mono, 48 kHz.
//
//   decay    a Geiger-counter click: a 0.4 ms noise burst with a short 3.1 kHz ring
//   flip     a tock whose pitch falls a whole tone per row, top row highest
//   decayB   inside the body: the same click and a thump, low-passed at 350 Hz,
//            because the alphas do not leave the body and a counter outside hears little
//   hitB     a muffled tock
//   be       an alpha stopped in beryllium and turned into a neutron: a short high tone
//   fission  a click and a thump; as the chain grows they run together
//   beta     a faint high tick
// A heartbeat under run B follows the picture's pulse.

import { mulberry32 } from './poem.js';

export const SR = 48000;

function click(buf, t, g, rng, ring = 3100) {
  const i0 = Math.round(t * SR), len = Math.round(0.008 * SR);
  for (let i = 0; i < len && i0 + i < buf.length; i++) {
    const s = i / SR;
    buf[i0 + i] += g * ((rng() * 2 - 1) * Math.exp(-s / 0.0004)
      + 0.45 * Math.sin(2 * Math.PI * ring * s) * Math.exp(-s / 0.0016));
  }
}

function tone(buf, t, f, g, dec) {
  const i0 = Math.round(t * SR), len = Math.round(dec * 7 * SR);
  for (let i = 0; i < len && i0 + i < buf.length; i++) {
    const s = i / SR;
    buf[i0 + i] += g * Math.min(1, s / 0.002) * Math.exp(-s / dec) * Math.sin(2 * Math.PI * f * s);
  }
}

function thump(buf, t, g) {
  const i0 = Math.round(t * SR), len = Math.round(0.5 * SR);
  let ph = 0;
  for (let i = 0; i < len && i0 + i < buf.length; i++) {
    const s = i / SR;
    ph += 2 * Math.PI * (40 + 70 * Math.exp(-s / 0.04)) / SR;
    buf[i0 + i] += g * Math.min(1, s / 0.003) * Math.exp(-s / 0.09) * Math.sin(ph);
  }
}

function lowpass(buf, hz) {
  const a = Math.exp(-2 * Math.PI * hz / SR);
  for (let pass = 0; pass < 2; pass++) {
    let y = 0;
    for (let i = 0; i < buf.length; i++) { y = (1 - a) * buf[i] + a * y; buf[i] = y; }
  }
}

// events: [{ t, type, row }], t in reel seconds. beats: heartbeat times with gains.
export function renderSound(events, duration, beats = []) {
  const n = Math.ceil(duration * SR);
  const dry = new Float32Array(n), muff = new Float32Array(n);
  const rng = mulberry32(84);
  for (const e of [...events].sort((p, q) => p.t - q.t)) {
    switch (e.type) {
      case 'decay': click(dry, e.t, 0.9, rng); break;
      case 'flip': tone(dry, e.t, 1320 * 2 ** (-e.row * 2 / 12), 0.14, 0.045); break;
      case 'decayB': click(muff, e.t, 1.4, rng); thump(muff, e.t, 0.5); break;
      case 'hitB': tone(muff, e.t, 520, 0.35, 0.05); break;
      case 'be': tone(dry, e.t, 2400, 0.16, 0.03); break;
      case 'fission': click(dry, e.t, 0.7, rng, 2300); thump(dry, e.t, 0.32); break;
      case 'beta': click(dry, e.t, 0.22, rng, 5200); break;
    }
  }
  for (const b of beats) thump(muff, b.t, 0.55 * b.g);
  lowpass(muff, 350);
  const out = new Float32Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) { out[i] = dry[i] + 0.55 * muff[i]; peak = Math.max(peak, Math.abs(out[i])); }
  const gain = peak > 0 ? 0.89 / peak : 1;          // peak at -1 dBFS
  for (let i = 0; i < n; i++) out[i] *= gain;
  return { samples: out, peakBeforeGain: peak };
}

export function wavBytes(samples) {
  const n = samples.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true);
  v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true);
  return new Uint8Array(buf);
}
