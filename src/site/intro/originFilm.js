/*
 * The origin, from the MES X site (MESX_V1): the resting star becomes a point of light that is
 * pulled toward the viewer, fractures into rays, draws a ridge of peaks and builds the MES X
 * wordmark up out of them. In MESX_V1 this ran on scroll; here it runs on its own clock so it
 * can follow straight on from the opening film's star, which sits on the same centre point.
 *
 * createOriginFilm(canvas, { identity, onProgress }) → { play(onEnd), skip(), destroy() }
 *   identity    the wordmark element (its box is where the construction lines aim)
 *   onProgress  called every frame with the CSS values for the wordmark and tagline
 */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ridge nodes (fractions of width/height). Index 6 is the summit.
const RIDGE = [[-0.02, 0.9], [0.07, 0.8], [0.15, 0.83], [0.25, 0.71], [0.32, 0.75], [0.41, 0.64], [0.5, 0.55], [0.57, 0.65], [0.64, 0.61], [0.72, 0.71], [0.8, 0.67], [0.9, 0.78], [1.02, 0.74]];
const RAYS = [1, 3, 5, 6, 8, 10, 11];
const DURATION = 5.6; // seconds from the star to the finished wordmark

export function createOriginFilm(canvas, { identity, onProgress }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1, raf = 0, t0 = 0, p = 0, done = null, destroyed = false;
  const stars = [];
  let s = 7;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 46; i++) stars.push({ x: rnd(), y: rnd() * 0.62, r: 0.4 + rnd() * 0.9, ph: rnd() * 6.28, d: rnd() });

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function glow(x, y, r, alpha, hot) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,240,205,${alpha})`);
    g.addColorStop(0.25, `rgba(255,214,150,${alpha * (hot ? 0.55 : 0.35)})`);
    g.addColorStop(0.6, `rgba(189,104,69,${alpha * 0.12})`);
    g.addColorStop(1, 'rgba(189,104,69,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
  const node = (i) => [RIDGE[i][0] * W, RIDGE[i][1] * H];

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, unit = Math.min(W, H);
    const a = easeInOut(range(p, 0, 0.24));   // pull toward the viewer
    const b = easeOut(range(p, 0.2, 0.44));   // fracture into rays
    const c = easeInOut(range(p, 0.36, 0.68)); // constellation of peaks
    const d = easeOut(range(p, 0.6, 0.86));   // identity constructed

    const warm = a * (1 - d * 0.6);
    if (warm > 0.01) {
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 0.9);
      bg.addColorStop(0, `rgba(150,50,50,${0.22 * warm})`);
      bg.addColorStop(1, 'rgba(45,0,0,0)');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    }

    const starA = b * (1 - d * 0.3);
    if (starA > 0.01) {
      for (const st of stars) {
        const tw = 0.55 + 0.45 * Math.sin(t * 0.8 + st.ph);
        const spread = lerp(0.15, 1, c);
        ctx.fillStyle = `rgba(245,230,200,${(starA * tw * (0.25 + st.d * 0.45)).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(cx + (st.x * W - cx) * spread, cy + (st.y * H - cy) * spread, st.r, 0, 6.2832); ctx.fill();
      }
    }

    // the point: starts as the opening film's resting star and is pulled toward the viewer
    const px = cx, py = cy + a * unit * 0.02;
    const pointFade = 1 - b;
    if (pointFade > 0.001) {
      // the film's soft halo, fading as the point gathers itself
      const halo = (1 - a) * pointFade;
      if (halo > 0.01) {
        const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 0.3);
        hg.addColorStop(0, `rgba(255,226,176,${0.13 * halo})`);
        hg.addColorStop(0.35, `rgba(224,170,120,${0.05 * halo})`);
        hg.addColorStop(1, 'rgba(150,70,50,0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, unit * 0.3, 0, 6.2832); ctx.fill();
      }
      if (a > 0.02) {
        const tr = ctx.createLinearGradient(px, py - unit * 0.18 * a, px, py);
        tr.addColorStop(0, 'rgba(224,201,138,0)');
        tr.addColorStop(1, `rgba(255,230,176,${0.5 * a * pointFade})`);
        ctx.strokeStyle = tr; ctx.lineWidth = 1 + a * 1.2;
        ctx.beginPath(); ctx.moveTo(px, py - unit * 0.18 * a); ctx.lineTo(px, py); ctx.stroke();
      }
      const breath = 0.5 - 0.5 * Math.cos((t * 6.2832) / 2.6);
      glow(px, py, lerp(Math.max(unit * 0.075, 34) * (1 + breath * 0.34), unit * 0.16, a), lerp(0.62, 1, a) * pointFade, true);
      ctx.fillStyle = `rgba(255,248,230,${pointFade})`;
      ctx.beginPath(); ctx.arc(px, py, lerp(4.2, 5.5, a), 0, 6.2832); ctx.fill();
    }

    const rayFade = b * (1 - c * 0.85);
    if (rayFade > 0.01) {
      ctx.lineCap = 'round';
      RAYS.forEach((ri, r) => {
        const n = node(ri);
        const k = easeOut(clamp(b * 1.15 - r * 0.025, 0, 1));
        const hx = lerp(px, n[0], k), hy = lerp(py, n[1], k);
        const lg = ctx.createLinearGradient(px, py, hx, hy);
        lg.addColorStop(0, 'rgba(255,230,176,0)');
        lg.addColorStop(0.7, `rgba(255,220,160,${0.45 * rayFade})`);
        lg.addColorStop(1, `rgba(255,245,220,${0.95 * rayFade})`);
        ctx.strokeStyle = lg; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(hx, hy); ctx.stroke();
        glow(hx, hy, 10, 0.8 * rayFade, false);
      });
    }

    if (c > 0.001) {
      ctx.beginPath();
      ctx.moveTo(node(0)[0], H);
      for (let i = 0; i < RIDGE.length; i++) { const q = node(i); ctx.lineTo(q[0], q[1]); }
      ctx.lineTo(W * 1.02, H); ctx.closePath();
      const fill = ctx.createLinearGradient(0, H * 0.5, 0, H);
      fill.addColorStop(0, `rgba(150,50,50,${0.28 * d})`);
      fill.addColorStop(1, `rgba(22,0,0,${0.9 * d})`);
      ctx.fillStyle = fill; ctx.fill();

      for (let e = 1; e <= 3; e++) {
        const ea = c * d * (0.22 - e * 0.05);
        if (ea <= 0) continue;
        ctx.strokeStyle = `rgba(224,201,138,${ea})`; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let j = 0; j < RIDGE.length; j++) {
          const m = node(j), off = e * unit * 0.045;
          const mx = lerp(cx, m[0], 1 + e * 0.04), my = m[1] + off;
          if (j === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
        }
        ctx.stroke();
      }

      const summit = 6, half = RIDGE.length - 1;
      ctx.strokeStyle = `rgba(224,201,138,${0.85 * c})`; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
      for (let side = -1; side <= 1; side += 2) {
        const steps = side < 0 ? summit : half - summit;
        const drawn = c * steps;
        ctx.beginPath();
        const s0 = node(summit); ctx.moveTo(s0[0], s0[1]);
        for (let k2 = 1; k2 <= Math.ceil(drawn); k2++) {
          const ia = summit + side * (k2 - 1), ib = summit + side * k2;
          if (ib < 0 || ib > half) break;
          const A = node(ia), B = node(ib), f = clamp(drawn - (k2 - 1), 0, 1);
          ctx.lineTo(lerp(A[0], B[0], f), lerp(A[1], B[1], f));
        }
        ctx.stroke();
      }
      for (let v = 0; v < RIDGE.length; v++) {
        const on = clamp((c - (Math.abs(v - summit) / 6) * 0.85) * 4, 0, 1);
        if (on <= 0) continue;
        const nn = node(v);
        glow(nn[0], nn[1], v === summit ? 26 : 12, 0.7 * on, v === summit);
        ctx.fillStyle = `rgba(255,245,220,${on})`;
        ctx.beginPath(); ctx.arc(nn[0], nn[1], v === summit ? 2.6 : 1.7, 0, 6.2832); ctx.fill();
      }

      // construction lines: the wordmark is drawn up out of the peaks
      if (d > 0.001 && identity) {
        const ir = identity.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
        const baseY = ir.bottom - cr.top, lift = 1 - Math.abs(d - 0.5) * 2;
        [5, 6, 8].forEach((idx, z) => {
          const nd = node(idx);
          const tx = ir.left - cr.left + ir.width * [0.18, 0.5, 0.84][z], ty = baseY - ir.height * d;
          const lg2 = ctx.createLinearGradient(nd[0], nd[1], tx, ty);
          lg2.addColorStop(0, `rgba(255,230,176,${0.5 * lift})`);
          lg2.addColorStop(1, 'rgba(255,230,176,0)');
          ctx.strokeStyle = lg2; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(nd[0], nd[1]); ctx.lineTo(tx, ty); ctx.stroke();
        });
      }
    }

    onProgress?.({
      idO: d, idReveal: easeInOut(d), idGlow: 1 - Math.abs(d - 0.7) * 2, lineOut: range(p, 0.04, 0.2),
    });
  }

  function tick(now) {
    raf = 0;
    if (destroyed) return;
    const t = now / 1000;
    if (!t0) t0 = t;
    p = clamp((t - t0) / DURATION, 0, 1);
    draw(t);
    if (p >= 1 && done) { const f = done; done = null; f(); }
    raf = requestAnimationFrame(tick);
  }

  const onResize = () => resize();
  window.addEventListener('resize', onResize);
  resize();

  return {
    play(onEnd) { done = onEnd; t0 = 0; if (!raf) raf = requestAnimationFrame(tick); },
    skip() { t0 = performance.now() / 1000 - DURATION; },
    destroy() { destroyed = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); },
  };
}
