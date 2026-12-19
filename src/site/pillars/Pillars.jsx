import { useEffect, useRef, useState } from 'react';
import { PILLARS_MESX } from './pillarsData.js';
import './pillars.css';

/*
 * "Orbit the summit": Build, Learn, Connect, Launch, from the MES X site (MESX_V1).
 * On desktop the section is tall and sticky; scrolling through it turns the orbit so each
 * pillar comes to the front in turn. Clicking a pillar (or using the arrow keys) does the same.
 * On phones the pillars are a plain list under the orbit.
 */
const N = PILLARS_MESX.length;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function place(k, active) {
  const theta = Math.PI / 2 + (k - active) * ((2 * Math.PI) / N);
  const x = 400 + 310 * Math.cos(theta), y = 290 + 150 * Math.sin(theta);
  const depth = (Math.sin(theta) + 1) / 2;
  return {
    '--px': `${((x / 800) * 100).toFixed(2)}%`,
    '--py': `${((y / 500) * 100).toFixed(2)}%`,
    '--ps': (0.62 + depth * 0.55).toFixed(3),
    '--po': (0.28 + depth * 0.72).toFixed(3),
    '--pz': String(Math.round(depth * 10)),
  };
}

export default function Pillars() {
  const section = useRef(null);
  const tabs = useRef([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = section.current;
    const mobile = window.matchMedia('(max-width: 720px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    const update = () => {
      raf = 0;
      if (mobile.matches || reduced.matches) return;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      if (r.top >= vh || r.bottom <= 0) return;
      const span = r.height - vh;
      const p = span <= 0 ? (r.top <= 0 ? 1 : 0) : clamp(-r.top / span, 0, 1);
      setActive(clamp(Math.floor(p * N), 0, N - 1));
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    req();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', req); window.removeEventListener('resize', req); };
  }, []);

  const go = (i, focus) => {
    setActive(i);
    if (focus) tabs.current[i]?.focus();
    const el = section.current;
    if (window.matchMedia('(max-width: 720px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + (r.height - window.innerHeight) * ((i + 0.5) / N), behavior: 'smooth' });
  };
  const onKey = (i) => (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go((i + 1) % N, true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go((i - 1 + N) % N, true); }
  };

  return (
    <section ref={section} className="mesx-pillars" id="pillars" aria-labelledby="mesx-pillars-title">
      <div className="mesx-pillars__stage">
        <header className="mesx-pillars__head">
          <p className="mesx-meta">Orbit the summit</p>
          <h2 id="mesx-pillars-title" className="mesx-sr-only">Program pillars</h2>
        </header>
        <div className="mesx-orbit" aria-hidden="true">
          <svg className="mesx-orbit__svg" viewBox="0 0 800 500">
            <ellipse className="mesx-orbit__ring" cx="400" cy="290" rx="310" ry="150" />
            <ellipse className="mesx-orbit__ring mesx-orbit__ring--inner" cx="400" cy="290" rx="220" ry="104" />
            <path className="mesx-orbit__peak-fill" d="M276 336 L350 258 L378 280 L420 206 L466 264 L494 242 L540 336Z" />
            <path className="mesx-orbit__peak" d="M276 336 L350 258 L378 280 L420 206 L466 264 L494 242 L540 336" />
            <circle className="mesx-orbit__summit" cx="420" cy="206" r="3" />
          </svg>
        </div>
        <div className="mesx-pillars__tabs" role="tablist" aria-label="Program pillars">
          {PILLARS_MESX.map((pl, k) => (
            <button
              key={pl.id}
              ref={(n) => { tabs.current[k] = n; }}
              type="button" role="tab" id={`mesx-tab-${pl.id}`} aria-controls={`mesx-panel-${pl.id}`}
              aria-selected={k === active} tabIndex={k === active ? 0 : -1}
              className="mesx-pillar-tab" style={place(k, active)}
              onClick={() => go(k)} onKeyDown={onKey(k)}
            >
              <span className="mesx-pillar-tab__dot" aria-hidden="true" />
              <span className="mesx-pillar-tab__num mesx-meta">0{k + 1}</span>
              <span className="mesx-pillar-tab__name">{pl.name}</span>
            </button>
          ))}
        </div>
        <div className="mesx-pillars__panels">
          {PILLARS_MESX.map((pl, k) => (
            <div key={pl.id} className={`mesx-pillar-panel${k === active ? ' is-active' : ''}`} id={`mesx-panel-${pl.id}`} role="tabpanel" aria-labelledby={`mesx-tab-${pl.id}`}>
              <p className="mesx-meta">Pillar 0{k + 1} / 0{N}</p>
              <h3>{pl.name}</h3>
              <p className="line">{pl.line}</p>
              <p className="detail">{pl.detail}</p>
              <ul>{pl.items.map((it, j) => <li key={it}>{it}<span>{String(j + 1).padStart(2, '0')}</span></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
