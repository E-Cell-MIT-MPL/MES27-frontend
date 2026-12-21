import { useEffect, useRef, useState } from 'react';
import { createTower } from './tower.js';
import { sfx, isMuted, setMuted } from '../lib/sound.js';
import { EVENT, FLOOR_M, LANDMARKS, MILESTONES, rankFor } from '../data/content.js';
import { toRoman } from './NumeralRush.jsx';
import { isGateOpen, onGate } from '../lib/gate.js';

const BEST_KEY = 'nirman-tower-best';
const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } };

/*
 * The landing: the summit on the left, the Tower of NIRMAN in an arched window on the right
 * (stacked on phones). The game only takes taps inside its window, and Space only once you have
 * played in it, so the rest of the page behaves like a page. Every few floors an MES fact unlocks.
 */
export default function TowerGame({ embedded = false }) {
  const hero = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const engaged = useRef(false); // has the visitor started playing (so Space drops a slab)?
  const [mode, setMode] = useState('attract');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBest);
  const [pop, setPop] = useState(null); // { text, id }
  const [fact, setFact] = useState(null); // the MES fact just unlocked
  const [unlocked, setUnlocked] = useState(0);
  const [result, setResult] = useState(null);
  const [mute, setMute] = useState(isMuted());
  const [shared, setShared] = useState(false);
  const scoreRef = useRef(0);
  const bestBefore = useRef(best);

  useEffect(() => {
    const g = createTower(canvas.current, {
      onTheme: (a, b) => {
        stage.current?.style.setProperty('--g1', a);
        stage.current?.style.setProperty('--g2', b);
      },
      onScore: (n) => {
        scoreRef.current = n;
        setScore(n);
        const m = MILESTONES.find((x) => x.at === n);
        if (m) {
          setFact({ ...m, id: Date.now() });
          setUnlocked(MILESTONES.filter((x) => x.at <= n).length);
          sfx('landmark');
        }
      },
      onPerfect: (c) => {
        sfx('perfect', c);
        setPop({ text: c > 1 ? `Perfectus ×${c}` : 'Perfectus', id: Date.now() });
      },
      onDrop: () => sfx('drop'),
      onOver: (n) => {
        sfx('miss');
        const b = Math.max(readBest(), n);
        try { localStorage.setItem(BEST_KEY, String(b)); } catch { /* private mode */ }
        setBest(b);
        const passed = [...LANDMARKS].reverse().find((l) => n * FLOOR_M >= l.m);
        const facts = MILESTONES.filter((x) => x.at <= n).length;
        const nextFact = MILESTONES.find((x) => x.at > n);
        setResult({ n, newBest: n > 0 && n > bestBefore.current, passed, facts, nextFact, rank: rankFor(n) });
        setFact(null);
        setMode('over');
      },
    });
    game.current = g;
    if (!g) setMode('nogl');

    // only render while the window is on screen, and not until the loading gateway has opened
    let visible = false;
    const apply = () => g?.setActive(visible && isGateOpen());
    apply();
    const off = onGate(apply);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; apply(); }, { threshold: 0.02 });
    io.observe(stage.current);
    const ro = new ResizeObserver(() => g?.resize());
    ro.observe(canvas.current);
    return () => { off(); io.disconnect(); ro.disconnect(); g?.dispose(); };
  }, []);

  const tap = () => {
    const g = game.current;
    if (!g) return;
    engaged.current = true;
    const r = g.tap();
    if (r === 'start') {
      bestBefore.current = readBest();
      scoreRef.current = 0;
      setResult(null); setFact(null); setPop(null); setShared(false); setUnlocked(0);
      setMode('play');
      sfx('start');
    }
  };

  // a tap is a short press without much movement (so a swipe over the window still scrolls)
  const down = useRef(null);
  const onPointerDown = (e) => {
    if (e.target.closest('a,button')) return;
    if (e.pointerType === 'mouse') { tap(); return; }
    down.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onPointerUp = (e) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12 && performance.now() - d.t < 450) tap();
  };

  // Space drops a slab only once you are playing and the window is on screen
  useEffect(() => {
    const k = (e) => {
      if (e.code !== 'Space' || e.repeat || !engaged.current) return;
      if (/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(document.activeElement?.tagName || '')) return;
      const r = stage.current.getBoundingClientRect();
      if (r.bottom < window.innerHeight * 0.3 || r.top > window.innerHeight * 0.7) return;
      e.preventDefault();
      tap();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const share = async () => {
    const text = `I built a ${result.n}-floor tower (${(result.n * FLOOR_M).toFixed(1)} m) in NIRMAN, the MES 2027 game. Beat it:`;
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) await navigator.share({ title: 'NIRMAN · MES 2027', text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); setShared(true); }
    } catch { /* cancelled */ }
  };

  const toggleMute = () => { setMuted(!mute); setMute(!mute); };

  // the game, in its own arched window
  const stageEl = (
      <div
        ref={stage}
        className="stage"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        role="application"
        aria-label="Tower of NIRMAN game. Click or tap to drop a slab."
      >
        <div className="stage-plaque"><span>Ludus</span><b>Turris</b><span>{score > 0 ? toRoman(score) : '·'}</span></div>
        <div className="stage-screen">
          <canvas ref={canvas} className="hero-canvas" />
          <div className="hero-sun" aria-hidden="true" />

          <p className="tap-pill"><span className="tap-dot" />Tap to lay the first stone</p>

          <div className="hud" aria-live="polite">
            <span className="hud-score">{score}</span>
            <span className="hud-sub">{(score * FLOOR_M).toFixed(1)} m · best {best} · {unlocked}/{MILESTONES.length} facts</span>
          </div>
          {pop && <span key={pop.id} className="pop">{pop.text}</span>}
          {fact && (
            <div key={fact.id} className="fact-card" role="status">
              <small>Floor {toRoman(fact.at)} · unlocked</small>
              <b>{fact.title}</b>
              <span>{fact.text}</span>
            </div>
          )}

          {mode === 'nogl' && <p className="nogl">This browser can’t run the game (WebGL is off).</p>}

          {mode === 'over' && result && (
            <div className="over" role="dialog" aria-label="Tower finished">
              <p className="over-kicker">{result.newBest ? 'New record!' : 'Tower complete'}</p>
              <p className="over-score"><b>{result.n}</b> {result.n === 1 ? 'floor' : 'floors'}</p>
              <p className="over-m">{(result.n * FLOOR_M).toFixed(1)} m · Rank <b>{result.rank.title}</b> <small>({result.rank.en})</small></p>
              <p className="over-cmp">
                {result.facts} of {MILESTONES.length} MES facts unlocked.
                {result.nextFact && <> Next at floor {result.nextFact.at}: <b>{result.nextFact.title}</b>.</>}
                {result.passed && <> Taller than {result.passed.name}.</>}
              </p>
              <div className="over-actions">
                <button type="button" className="btn btn-red" onClick={tap}>Build again</button>
                <button type="button" className="btn btn-paper" onClick={share}>{shared ? 'Link copied!' : 'Challenge a friend'}</button>
              </div>
            </div>
          )}

          <div className="stage-foot">
            <button type="button" className="icon-btn" onClick={toggleMute} aria-label={mute ? 'Turn sound on' : 'Turn sound off'} aria-pressed={!mute}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
                {mute ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />}
              </svg>
            </button>
            <span className="hero-hint">{mode === 'play' ? 'Tap / Space to drop' : `Best: ${best} ${best === 1 ? 'floor' : 'floors'}`}</span>
          </div>
        </div>
      </div>
  );

  // in the games section: just the game window, no landing copy around it
  if (embedded) return <div className={`hero-embed is-${mode}`}>{stageEl}</div>;

  return (
    <section id="play" ref={hero} className={`hero hero-split is-${mode}`} data-tone="linen" aria-label="MES 2027 · NIRMAN">
      <div className="wrap hero-grid">
        {/* the summit, always readable */}
        <div className="hero-copy">
          <p className="sticker sticker-tilt">{EVENT.name} · Edition {EVENT.edition}</p>
          <h1 className="hero-title">NIRMAN</h1>
          <p className="hero-tag">{EVENT.tagline}</p>
          <ul className="hero-facts">
            <li><b>X</b><span>Edition</span></li>
            <li><b>III</b><span>Days</span></li>
            <li><b>{EVENT.passPrice}</b><span>Pass</span></li>
          </ul>
          <p className="hero-where">{EVENT.venue} · {EVENT.dates}</p>
          <div className="hero-ctas">
            <a className="btn btn-red btn-big" href={EVENT.passUrl} >Get your pass · {EVENT.passPrice}</a>
            <a className="btn btn-paper" href="#/agenda">See the agenda</a>
          </div>
          <p className="hero-play-note">Your first challenge starts here. Tap to drop a slab, build your tower and unlock the summit story.</p>
        </div>

        {stageEl}
      </div>
    </section>
  );
}
