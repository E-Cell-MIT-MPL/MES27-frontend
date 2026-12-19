import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sound.js';

/* PITCH TANK: stop the swinging needle in the gold. Three beats, one
   tap each, the needle never waits. Your total decides your round. */

const CX = 150; const CY = 150; const R = 116;
const pt = (deg, r = R) => { const a = (deg * Math.PI) / 180; return [CX - r * Math.cos(a), CY - r * Math.sin(a)]; };
const arc = (a, b, r = R) => {
  const [x1, y1] = pt(Math.max(0, a), r); const [x2, y2] = pt(Math.min(180, b), r);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};
const BEATS = ['Problem', 'Market', 'Ask'];
const GOLD = 8; const GOOD = 22;
const V = {
  aurum: { label: 'Aurum!', pts: 40 },
  bene: { label: 'Bene', pts: 20 },
  minime: { label: 'Minime', pts: 5 },
};
const ROUND = [
  { at: 110, title: 'Unicorn', text: 'The Senate is fighting over your term sheet.' },
  { at: 80, title: 'Series A', text: 'Three investors want a follow-up call.' },
  { at: 45, title: 'Seed round', text: 'An angel liked your vibe. Barely.' },
  { at: 0, title: 'Bootstrapped', text: 'The crowd went to get snacks. Try again.' },
];
const BEST_KEY = 'nirman-pitch-best';

export default function PitchTank({ onEnd }) {
  const [phase, setPhase] = useState('idle'); // idle | run | done
  const [res, setRes] = useState([]);
  const [target, setTarget] = useState(90);
  const [flash, setFlash] = useState(null);
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } });
  const needle = useRef(null);
  const angle = useRef(90);
  const t0 = useRef(0);
  const round = res.length;

  useEffect(() => {
    if (phase !== 'run') return undefined;
    let raf;
    const spd = 3.2 + round * 1.0;
    const tick = (now) => {
      const t = (now - t0.current) / 1000;
      angle.current = 90 + 86 * Math.sin(t * spd);
      needle.current?.setAttribute('transform', `rotate(${(angle.current - 90).toFixed(2)} ${CX} ${CY})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, round]);

  const newTarget = () => setTarget(30 + Math.random() * 120);

  const press = () => {
    if (phase !== 'run') {
      setRes([]); setFlash(null); newTarget();
      t0.current = performance.now() - Math.random() * 800;
      setPhase('run');
      sfx('tick');
      return;
    }
    const off = Math.abs(angle.current - target);
    const v = off <= GOLD ? 'aurum' : off <= GOOD ? 'bene' : 'minime';
    sfx(v === 'aurum' ? 'gold' : v === 'bene' ? 'good' : 'miss');
    const next = [...res, v];
    setRes(next);
    setFlash({ v, id: Date.now() });
    if (next.length >= 3) {
      setPhase('done');
      const total = next.reduce((s, x) => s + V[x].pts, 0);
      if (total > best) { setBest(total); try { localStorage.setItem(BEST_KEY, String(total)); } catch { /* ignore */ } }
      onEnd && onEnd();
    } else newTarget();
  };

  const total = res.reduce((s, x) => s + V[x].pts, 0);
  const verdict = ROUND.find((r) => total >= r.at);

  return (
    <div className="mini pitch">
      <div className="mini-head">
        <h3>Pitch Tank</h3>
        <p>Stop the needle in the gold. Three taps: problem, market, ask.</p>
      </div>

      <div className="beats">
        {BEATS.map((b, i) => (
          <span key={b} className={`beat ${i === round && phase === 'run' ? 'is-now' : ''} ${res[i] ? `is-${res[i]}` : ''}`}>
            {b}{res[i] && <em>{V[res[i]].label}</em>}
          </span>
        ))}
      </div>

      <button
        className="gauge"
        onPointerDown={(e) => { e.preventDefault(); press(); }}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } }}
        aria-label={phase === 'run' ? `Stop the needle for ${BEATS[round]}` : 'Start Pitch Tank'}
      >
        <svg viewBox="0 0 300 168" aria-hidden="true">
          <path d={arc(0, 180)} className="g-track" />
          <path d={arc(target - GOOD, target + GOOD)} className="g-good" />
          <path d={arc(target - GOLD, target + GOLD)} className="g-gold" />
          {Array.from({ length: 13 }, (_, i) => {
            const [x1, y1] = pt(i * 15, R - 17); const [x2, y2] = pt(i * 15, R - 26);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="g-tick" />;
          })}
          <g ref={needle}><line x1={CX} y1={CY} x2={CX} y2={CY - R + 4} className="g-needle" /></g>
          <circle cx={CX} cy={CY} r="10" className="g-hub" />
        </svg>
        {flash && <span key={flash.id} className={`stamp stamp-${flash.v}`}>{V[flash.v].label}</span>}
        <span className="gauge-cta">
          {phase === 'run' ? `Tap! · ${BEATS[round]}` : phase === 'done' ? 'Pitch again' : 'Tap to pitch'}
        </span>
      </button>

      <div className={`verdict ${phase === 'done' ? 'is-on' : ''}`} aria-live="polite">
        {phase === 'done' ? (
          <>
            <b>{verdict.title} · {total}/120</b>
            <span>{verdict.text}</span>
          </>
        ) : <span>Best: {best}/120</span>}
      </div>
    </div>
  );
}
