import { useEffect, useRef, useState } from 'react';
import { Scene, render, stateAt, virtualCache, buildSprites, drawCanvas } from './forum.jsx';
import MosaicTitle from './MosaicTitle.jsx';

/*
 * The landing gate. You arrive at the entrance of the forum: NIRMAN laid as a floor mosaic
 * (push the stones about with the cursor) and an invitation to enter. Click, tap, Enter or Space
 * and the title clears, then the walk plays: down the colonnade at an easy pace, up the Curia
 * steps, the guards lift their crossed spears, the bar comes off, the doors open and the light
 * from inside fades into the site. About five seconds; a tap during the walk hurries it along.
 *
 * Walk timeline after entering: [ms, progress of the original scroll walk]
 */
const KEYS = [
  [0, 0],
  [300, 0], // the title clears first
  [2600, 0.58], // down the colonnade to the foot of the steps
  [3000, 0.66], // up the steps, face to face with the guards
  [3250, 0.7], // spears up
  [3420, 0.73], // guards step aside
  [3600, 0.76], // bar lifted
  [4150, 0.85], // the doors swing open
  [4550, 0.9], // through, into the light
];
const WALK = [KEYS[1][0], KEYS[2][0]];
const OPEN_AT = 4400; // hand over while the light is brightest
const LEAVE_MS = 600; // then the light fades into the page: five seconds in all

const smooth = (k) => k * k * (3 - 2 * k);
function progressAt(t) {
  if (t <= 0) return 0;
  for (let i = 1; i < KEYS.length; i += 1) {
    const [t1, p1] = KEYS[i];
    if (t <= t1) {
      const [t0, p0] = KEYS[i - 1];
      const k = (t - t0) / (t1 - t0);
      // the walk eases off the mark and settles at the steps
      return p0 + (p1 - p0) * (i === 2 ? 0.35 * k + 0.65 * smooth(k) : k);
    }
  }
  return KEYS[KEYS.length - 1][1];
}
/* eye height: a slow breath while waiting at the entrance, a light step rhythm while walking */
function bobAt(walking, t, now) {
  if (!walking) return 0.025 * Math.sin(now * 0.0016);
  if (t <= WALK[0] || t >= WALK[1]) return 0;
  const k = (t - WALK[0]) / (WALK[1] - WALK[0]);
  return 0.05 * Math.sin(Math.PI * k) * Math.sin(t * 0.0095);
}

export default function Gateway({ onOpen, onDone }) {
  const stage = useRef(null);
  const svg = useRef(null);
  const cv = useRef(null);
  const flash = useRef(null);
  const enterBtn = useRef(null);
  const walking = useRef(false);
  const speed = useRef(1);
  const [phase, setPhase] = useState('idle'); // idle → walk → leaving
  const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  // phones and small screens get the lighter scene (see render in forum.jsx)
  const lite = coarse || (typeof window !== 'undefined' && window.innerWidth < 760);

  const enter = () => {
    if (walking.current) { speed.current = 2.5; return; } // already walking: hurry
    walking.current = true;
    setPhase('walk');
  };

  useEffect(() => {
    enterBtn.current?.focus({ preventScroll: true });
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let p = 0;
    let opened = false;
    let drawn = false;
    let lastP = -1;
    let canvasMode = null;
    // draw a frame: into the canvas on phones once it is ready, otherwise into the SVG
    const paint = (bob) => {
      if (!svg.current) return;
      if (canvasMode && cv.current) {
        render(svg.current, p, bob, true, canvasMode.V);
        drawCanvas(cv.current, svg.current, canvasMode.V, canvasMode.S);
      } else render(svg.current, p, bob, lite);
    };
    let lastBob = 0;
    const fx = { spears: 0, bar: 0 };
    const timers = [];

    const pulse = (cls, ms) => {
      const el = stage.current;
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
      timers.push(setTimeout(() => el.classList.remove(cls), ms));
    };

    const frame = (now) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (walking.current) t += dt * speed.current;
      p = progressAt(t);
      // on phones the landing holds still (no idle breathing), so nothing redraws until you enter
      // once through the doors nothing moves, so stop redrawing while the light fades out
      const bob = bobAt(walking.current, t, now);
      const still = p === lastP && bob === lastBob;
      if (svg.current && !still && (walking.current || !lite || !drawn)) { paint(bob); drawn = true; }
      lastP = p;
      lastBob = bob;

      if (walking.current) {
        const st = stateAt(p);
        if (st.spears >= 1 && fx.spears < 1) pulse('is-clash', 450);
        if (st.bar >= 1 && fx.bar < 1) pulse('is-thud', 550);
        fx.spears = st.spears;
        fx.bar = st.bar;
        const glow = t >= OPEN_AT ? 1 : st.flash;
        if (flash.current) flash.current.style.opacity = (glow * 0.97).toFixed(3);
        if (!opened && t >= OPEN_AT) {
          opened = true;
          onOpen?.();
          setPhase('leaving');
          timers.push(setTimeout(() => onDone?.(), LEAVE_MS));
        }
      }
      if (t < OPEN_AT + LEAVE_MS) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const ro = new ResizeObserver(() => svg.current && paint(0));
    // phones: bake columns, guards and torches into bitmaps while the landing waits, then switch
    // from the SVG to a single canvas (see the canvas backend in forum.jsx)
    if (lite && svg.current) {
      buildSprites(svg.current).then((S) => {
        if (!S || !svg.current) return;
        canvasMode = { V: virtualCache(svg.current), S };
        stage.current?.classList.add('is-canvas');
        paint(0);
      }).catch(() => {});
    }
    if (svg.current) ro.observe(svg.current);

    const key = (e) => {
      if (!walking.current) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); walking.current = true; setPhase('walk'); }
        return;
      }
      speed.current = 2.5;
    };
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', key);
    };
  }, [onOpen, onDone, lite]);

  return (
    <section
      className={`gate is-${phase}${lite ? ' is-lite' : ''}`}
      onClick={(e) => { if (phase !== 'idle' || !e.target.closest('.gate-mosaic')) enter(); }}
      aria-label="MES 2027 · NIRMAN"
    >
      <div className="gate-stage" ref={stage}>
        <Scene svgRef={svg} />
        {lite && <canvas ref={cv} className="f-canvas" aria-hidden="true" />}
      </div>
      <div className="gate-dusk" aria-hidden="true" />

      <div className="gate-door" aria-hidden={phase !== 'idle'}>
        <p className="gate-kicker">E-Cell MIT Manipal presents · MES 2027 · Edition X</p>
        <h1 className="sr-only">NIRMAN</h1>
        <MosaicTitle />
        <p className="gate-line">The 10th Manipal Entrepreneurship Summit</p>
        <button type="button" ref={enterBtn} className="gate-enter" onClick={(e) => { e.stopPropagation(); enter(); }}>
          {coarse ? 'Tap to enter' : 'Click to enter'}
        </button>
        {!coarse && <p className="gate-hint">or press Enter</p>}
      </div>

      {phase !== 'idle' && (
        <button type="button" className="gate-skip" onClick={(e) => { e.stopPropagation(); speed.current = 2.5; }}>Faster</button>
      )}

      <div className="gate-flash" ref={flash} aria-hidden="true" />
    </section>
  );
}
