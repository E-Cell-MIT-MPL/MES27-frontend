import { useEffect, useRef } from 'react';
import { PAL, borderBand, buildTiles, drawTiles, setupCanvas } from '../mosaic/mosaic.js';

/*
 * NIRMAN as a floor mosaic at the entrance to the forum, as in mes-roman2: sanguine letters
 * outlined in sepia on a linen ground, inside a sepia and camo/linen chequer border.
 * The tesserae are laid the way a mosaicist works (border, letter outlines, letters, ground)
 * and the pointer nudges the stones aside.
 *
 * Cinzel Decorative, with a little air between the letters so the swashes don't run together.
 */
const WORD = 'NIRMAN';
const SPACING = 0.07; // gap between letters, as a fraction of the font size

function measure(ctx, size, family) {
  ctx.font = `700 ${size}px ${family}`;
  const widths = [...WORD].map((ch) => ctx.measureText(ch).width);
  return { widths, total: widths.reduce((a, b) => a + b, 0) + size * SPACING * (WORD.length - 1) };
}

/** Boolean mask of the spaced word on the tile grid (sampling the centre of each cell). */
function wordMask(cols, rows, cell, family, maxW, maxH, thicken) {
  const c = document.createElement('canvas');
  c.width = cols * cell;
  c.height = rows * cell;
  const g = c.getContext('2d');
  let size = maxH;
  let m = measure(g, size, family);
  if (m.total > maxW) { size = Math.floor(size * (maxW / m.total)); m = measure(g, size, family); }
  g.fillStyle = '#000';
  g.textBaseline = 'alphabetic';
  let x = (c.width - m.total) / 2;
  const y = c.height * 0.5 + size * 0.36;
  // a stroke around each glyph thickens hairlines so every stroke is at least a tile wide
  g.lineWidth = thicken;
  g.lineJoin = 'round';
  g.strokeStyle = '#000';
  [...WORD].forEach((ch, i) => { g.fillText(ch, x, y); g.strokeText(ch, x, y); x += m.widths[i] + size * SPACING; });
  const data = g.getImageData(0, 0, c.width, c.height).data;
  return (col, row) => {
    if (col < 0 || row < 0 || col >= cols || row >= rows) return false;
    const px = Math.floor(col * cell + cell / 2);
    const py = Math.floor(row * cell + cell / 2);
    return data[(py * c.width + px) * 4 + 3] > 120;
  };
}

export default function MosaicTitle() {
  const wrap = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const host = wrap.current;
    const cv = canvas.current;
    if (!host || !cv) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    let tiles = [];
    let ctx = null;
    let w = 0;
    let h = 0;
    let frame = 0;
    let start = 0;
    let laid = reduced ? 1 : 0;
    const pointer = { x: 0, y: 0, strength: 0, target: 0 };
    let alive = true;

    const draw = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      const push = pointer.strength > 0.01 ? { x: pointer.x, y: pointer.y, r2: 70 * 70, strength: pointer.strength } : null;
      drawTiles(ctx, tiles, laid, { window: 0.1, push });
    };
    const loop = () => {
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (laid < 1) {
          const t = Math.min(1, (performance.now() - start) / 2200);
          laid = t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        }
        pointer.strength += (pointer.target - pointer.strength) * 0.14;
        draw();
        if (laid < 1 || Math.abs(pointer.target - pointer.strength) > 0.005) loop();
      });
    };

    const build = async () => {
      try { await document.fonts.load('700 120px "Cinzel Decorative"'); await document.fonts.load('900 60px "Cinzel"'); } catch { /* fallback fonts still work */ }
      if (!alive) return;
      const W = host.clientWidth;
      const H = host.clientHeight;
      const cell = W > 700 ? 10 : 6;
      const cols = Math.floor(W / cell);
      const rows = Math.floor(H / cell);
      w = cols * cell;
      h = rows * cell;
      const family = W > 700 ? '"Cinzel Decorative", "Cinzel", serif' : '"Cinzel", serif';
      const nirman = wordMask(cols, rows, cell, family, w * (W > 700 ? 0.82 : 0.84), h * 0.66, cell * (W > 700 ? 1.1 : 0.5));
      const edge = (col, row) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !nirman(col + a, row + b));
      const kind = (col, row) => {
        const b = borderBand(col, row, cols, rows, 0);
        if (b !== undefined) return b ? 'border' : null;
        if (nirman(col, row)) return W > 700 && edge(col, row) ? 'outline' : 'letter';
        return 'ground';
      };
      const colorAt = (col, row) => {
        const b = borderBand(col, row, cols, rows, 0);
        if (b !== undefined) return b;
        const k = kind(col, row);
        if (k === 'outline') return PAL.sepia;
        if (k === 'letter') return PAL.sanguine;
        return PAL.linen;
      };
      const cx = cols / 2;
      const cy = rows / 2;
      const order = (col, row, r) => {
        const k = kind(col, row);
        const rand = r() * 0.12;
        if (k === 'border') return ((col + row) / (cols + rows)) * 0.18 + rand * 0.2;
        if (k === 'outline') return 0.2 + (col / cols) * 0.18 + rand;
        if (k === 'letter') return 0.4 + (col / cols) * 0.2 + rand;
        return 0.6 + Math.hypot((col - cx) / cols, (row - cy) / rows) * 0.5 + rand;
      };
      tiles = buildTiles({ cols, rows, cell, colorAt, order, seed: 27 });
      ctx = setupCanvas(cv, w, h);
      start = performance.now();
      draw();
      if (!reduced && laid < 1) loop();
    };

    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.target = 1;
      if (!frame) loop();
    };
    const onLeave = () => { pointer.target = 0; if (!frame) loop(); };
    if (fine && !reduced) {
      cv.addEventListener('pointermove', onMove, { passive: true });
      cv.addEventListener('pointerleave', onLeave);
    }
    let t = 0;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (ctx) laid = 1; build(); }, 150); });
    build();
    ro.observe(host);
    return () => {
      alive = false;
      ro.disconnect();
      clearTimeout(t);
      if (frame) cancelAnimationFrame(frame);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="gate-mosaic" ref={wrap} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
