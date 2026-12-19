/*
 * A tiny tessera engine (from mes-roman2/src/lib/mosaic.js).
 * A picture is described as colorAt(col, row) on a grid; every cell becomes a slightly irregular
 * tile (size, offset and angle jitter) so it reads as hand-set stone rather than pixels.
 */
export function rng(seed) {
  let s = (Math.imul(seed + 1, 2654435761) >>> 0) % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Small lightness variation so neighbouring tiles of one colour are never identical. */
export function vary(hex, r, amount = 0.06) {
  const [a, b, c] = hexToRgb(hex);
  const k = 1 + (r() - 0.5) * 2 * amount;
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(a)},${f(b)},${f(c)})`;
}

/** Darken a hex colour for the grout between stones. */
export function grout(hex) {
  const [a, b, c] = hexToRgb(hex);
  const k = 0.78;
  return `rgb(${Math.round(a * k)},${Math.round(b * k)},${Math.round(c * k)})`;
}

export function buildTiles({ cols, rows, cell, colorAt, seed = 7, order }) {
  const r = rng(seed);
  const tiles = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const base = colorAt(col, row);
      if (!base) continue;
      tiles.push({
        col,
        row,
        x: col * cell + cell / 2 + (r() - 0.5) * cell * 0.12,
        y: row * cell + cell / 2 + (r() - 0.5) * cell * 0.12,
        s: cell * (0.8 + r() * 0.1),
        rot: (r() - 0.5) * 0.12,
        color: vary(base, r),
        key: order ? order(col, row, r) : r(),
        // where the stone flies in from while it is being laid
        sx: (r() - 0.5) * 120,
        sy: -40 - r() * 140,
        sr: (r() - 0.5) * 2.4,
      });
    }
  }
  tiles.sort((a, b) => a.key - b.key);
  tiles.forEach((t, i) => { t.rank = i / Math.max(1, tiles.length - 1); });
  return tiles;
}

/** Draw tiles posed for laying progress p (0..1). Each tile animates in its own short window. */
export function drawTiles(ctx, tiles, p, { window: win = 0.12, push } = {}) {
  for (const t of tiles) {
    const local = Math.min(1, Math.max(0, (p - t.rank * (1 - win)) / win));
    if (local <= 0) continue;
    const e = 1 - (1 - local) ** 3;
    let x = t.x + t.sx * (1 - e);
    let y = t.y + t.sy * (1 - e);
    let rot = t.rot + t.sr * (1 - e);
    if (push) {
      const dx = t.x - push.x;
      const dy = t.y - push.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < push.r2) {
        const f = (1 - d2 / push.r2) * push.strength;
        const d = Math.sqrt(d2) || 1;
        x += (dx / d) * f * 10;
        y += (dy / d) * f * 10;
        rot += f * 0.5 * (t.col % 2 ? 1 : -1);
      }
    }
    ctx.globalAlpha = Math.min(1, local * 1.6);
    ctx.fillStyle = t.color;
    if (Math.abs(rot) < 0.002) {
      ctx.fillRect(x - t.s / 2, y - t.s / 2, t.s, t.s);
    } else {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillRect(-t.s / 2, -t.s / 2, t.s, t.s);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

export function setupCanvas(canvas, w, h) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export const PAL = {
  sepia: '#2d0000',
  sanguine: '#963232',
  linen: '#f5f0e1',
  camo: '#87875a',
  pine: '#1e230f',
};

/** Rasterise text into a boolean mask on the grid (sampling the centre of each cell). */
export function textMask({ cols, rows, cell, lines }) {
  const c = document.createElement('canvas');
  c.width = cols * cell;
  c.height = rows * cell;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  lines.forEach((l) => {
    g.font = l.font;
    g.fillText(l.text, c.width / 2, l.y);
    if (l.thicken) {
      // widen hairlines so every stroke is at least about one tile wide
      g.lineWidth = l.thicken;
      g.lineJoin = 'round';
      g.strokeStyle = '#000';
      g.strokeText(l.text, c.width / 2, l.y);
    }
  });
  const data = g.getImageData(0, 0, c.width, c.height).data;
  return (col, row) => {
    if (col < 0 || row < 0 || col >= cols || row >= rows) return false;
    const x = Math.floor(col * cell + cell / 2);
    const y = Math.floor(row * cell + cell / 2);
    return data[(y * c.width + x) * 4 + 3] > 110;
  };
}

/** Border: sepia rule, camo/linen chequer, sepia rule. Returns a colour, null (empty) or undefined (inside). */
export function borderBand(col, row, cols, rows, inset = 1) {
  const d = Math.min(col, row, cols - 1 - col, rows - 1 - row);
  if (d === inset) return PAL.sepia;
  if (d === inset + 1) return (col + row) % 2 ? PAL.camo : PAL.linen;
  if (d === inset + 2) return PAL.sepia;
  if (d < inset) return null;
  return undefined;
}
