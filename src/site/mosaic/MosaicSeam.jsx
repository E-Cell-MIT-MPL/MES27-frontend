import { useEffect, useRef } from 'react';
import { TONES } from '../lib/useTones.js';
import { buildTiles, drawTiles, grout, rng, setupCanvas } from './mosaic.js';

/* blend two hex colours */
const mixHex = (a, b, t) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

/*
 * The hand-off between two sections, laid in stone (from mes-roman2's MosaicSeam).
 * The upper colour gives way to the lower one through two in-between shades, tile by tile and
 * scattered, so even dark-to-light hand-offs read as a gradient rather than an edge. Seams
 * between very different tones are taller. Always laid;
 * on a desktop the stones move aside under the cursor. A gold Greek-key band runs along the
 * centre line, which is also where the shades cross over, half-way between the two sections.
 * from / to are tone names (see TONES), so the seam matches the sections exactly.
 */
export default function MosaicSeam({ from, to, seed = 1, band = true }) {
  const host = useRef(null);
  const cv = useRef(null);
  const A = TONES[from].bg;
  const B = TONES[to].bg;
  // the bigger the jump in lightness, the taller the seam
  const ROWS = Math.round(12 + Math.abs(lum(A) - lum(B)) * 16);

  useEffect(() => {
    const el = host.current;
    const canvas = cv.current;
    if (!el || !canvas) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    let st = null;
    let raf = 0;
    const p = 1;
    const ptr = { x: 0, y: 0, s: 0, target: 0 };

    const make = () => {
      const W = el.clientWidth;
      const cell = W > 800 ? 12 : 9;
      const cols = Math.ceil(W / cell);
      const r = rng(seed * 97);
      // a ragged front: a smoothed random walk across the width
      const front = [];
      let v = 0.5;
      for (let c = 0; c < cols; c += 1) { v += (r() - 0.5) * 0.12; v = Math.min(0.6, Math.max(0.4, v * 0.9 + 0.05)); front.push(v); }
      const shades = [A, mixHex(A, B, 0.33), mixHex(A, B, 0.67), B];
      const pick = [];
      for (let row = 0; row < ROWS; row += 1) {
        const t = (row + 0.5) / ROWS;
        // position across the seam, scattered, mapped onto four shades
        pick.push(front.map((f) => {
          const v = (t - f) * 1.6 + 0.5 + (r() - 0.5) * 0.5;
          return shades[Math.max(0, Math.min(3, Math.floor(v * 4)))];
        }));
      }
      // stones are laid from the middle of the seam outwards, like a floor being finished
      const tiles = buildTiles({ cols, rows: ROWS, cell, colorAt: (c, row) => pick[row][c], seed, order: (c, row, rr) => Math.abs(c / cols - 0.5) * 0.7 + rr() * 0.3 });
      const w = cols * cell;
      const h = ROWS * cell;
      st = { w, h, tiles, pick, cell, cols, ctx: setupCanvas(canvas, w, h) };
    };

    const draw = () => {
      if (!st) return;
      const { ctx, w, h, tiles, pick, cell, cols } = st;
      ctx.clearRect(0, 0, w, h);
      for (let row = 0; row < ROWS; row += 1) {
        for (let c = 0; c < cols; c += 1) {
          ctx.fillStyle = grout(pick[row][c]);
          ctx.fillRect(c * cell, row * cell, cell + 0.5, cell + 0.5);
        }
      }
      const push = ptr.s > 0.01 ? { x: ptr.x, y: ptr.y, r2: 64 * 64, strength: ptr.s } : null;
      drawTiles(ctx, tiles, p, { push });
    };

    const tick = () => {
      raf = 0;
      ptr.s += (ptr.target - ptr.s) * 0.15;
      draw();
      if (Math.abs(ptr.target - ptr.s) > 0.004) raf = requestAnimationFrame(tick);
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(tick); };

    make();
    tick();
    const ro = new ResizeObserver(() => { make(); req(); });
    ro.observe(el);
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.target = 1;
      req();
    };
    const leave = () => { ptr.target = 0; req(); };
    if (fine && !reduced) {
      canvas.addEventListener('pointermove', move, { passive: true });
      canvas.addEventListener('pointerleave', leave);
    }
    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, [A, B, ROWS, seed]);

  return (
    <div className="seam" ref={host} aria-hidden="true" style={{ background: `linear-gradient(${A} 50%, ${B} 50%)` }}>
      <canvas ref={cv} />
      {band && <div className="seam-band"><div className="meander" /></div>}
    </div>
  );
}
