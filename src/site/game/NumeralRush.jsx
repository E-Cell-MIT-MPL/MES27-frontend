import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sound.js';
import { getBest, saveBest } from '../lib/best.js';

/* NUMERAL RUSH: 30 seconds of Roman numerals. Read them, write them.
   Right = +1 (streaks of 3+ score double). Wrong = −3 seconds. */

const MAP = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const toRoman = (n) => { let s = ''; for (const [v, r] of MAP) while (n >= v) { s += r; n -= v; } return s; };
// a classic mistake: writing it without subtraction (IIII, VIIII, XXXX…)
const naive = (n) => { let s = ''; for (const [v, r] of [[1000, 'M'], [500, 'D'], [100, 'C'], [50, 'L'], [10, 'X'], [5, 'V'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };

const FUN = [10, 27, 49, 99, 250, 404, 1999, 2027, 2026, 1024, 14, 44, 3999, 888, 1453, 753];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (a) => a.sort(() => Math.random() - 0.5);

function question(level) {
  const n = Math.random() < 0.25 ? FUN[rnd(0, FUN.length - 1)] : rnd(1, Math.min(3999, 20 + level * 120));
  const toR = Math.random() < 0.5;
  const nearby = shuffle([n + 1, n - 1, n + 10, n - 10, n + 5, n + 100, n - 100].filter((v) => v > 0 && v < 4000 && v !== n));
  if (toR) {
    const opts = new Set([toRoman(n)]);
    const nv = naive(n);
    if (nv !== toRoman(n)) opts.add(nv);
    for (const v of nearby) { if (opts.size >= 4) break; opts.add(toRoman(v)); }
    return { prompt: String(n), ask: 'Write it in Roman', answer: toRoman(n), opts: shuffle([...opts]) };
  }
  const opts = new Set([String(n)]);
  for (const v of nearby) { if (opts.size >= 4) break; opts.add(String(v)); }
  return { prompt: toRoman(n), ask: 'What number is this?', answer: String(n), opts: shuffle([...opts]) };
}

const TIME = 30;

export default function NumeralRush({ onEnd }) {
  const [phase, setPhase] = useState('idle');
  const [q, setQ] = useState(() => question(0));
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [flash, setFlash] = useState(null);
  const [best, setBest] = useState(() => getBest('numerals') || 0);
  const end = useRef(0);
  const scoreRef = useRef(0);

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const iv = setInterval(() => {
      const l = Math.max(0, (end.current - performance.now()) / 1000);
      setLeft(l);
      if (l <= 0) {
        clearInterval(iv);
        setPhase('over');
        if (saveBest('numerals', scoreRef.current)) setBest(scoreRef.current);
        sfx('landmark');
        onEnd && onEnd();
      }
    }, 100);
    return () => clearInterval(iv);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    end.current = performance.now() + TIME * 1000;
    scoreRef.current = 0;
    setScore(0); setStreak(0); setLeft(TIME); setQ(question(0)); setFlash(null);
    setPhase('play');
    sfx('start');
  };

  const pick = (o) => {
    if (phase !== 'play') return;
    if (o === q.answer) {
      const s2 = streak + 1;
      const pts = s2 >= 3 ? 2 : 1;
      scoreRef.current += pts;
      setScore(scoreRef.current); setStreak(s2);
      setFlash({ ok: true, text: s2 >= 3 ? `+${pts} · streak ${s2}` : '+1', id: Date.now() });
      sfx('perfect', Math.min(10, s2));
    } else {
      end.current -= 3000;
      setStreak(0);
      setFlash({ ok: false, text: `−3s · it was ${q.answer}`, id: Date.now() });
      sfx('miss');
    }
    setQ(question(scoreRef.current));
  };

  return (
    <div className="mini">
      <div className="mini-head">
        <h3>Numeral Rush</h3>
        <p>30 seconds. Read and write Roman numerals. Streaks score double.</p>
      </div>
      <div className="rush">
        <div className="rush-bar"><span style={{ transform: `scaleX(${left / TIME})` }} /></div>
        <div className="rush-top">
          <span>Score <b>{score}</b></span>
          <span>{phase === 'play' ? `${left.toFixed(1)}s` : `Best ${best}`}</span>
        </div>
        <div className="rush-q">
          <small>{phase === 'play' ? q.ask : 'Quick: what is MMXXVII?'}</small>
          <b className={q.prompt.length > 9 ? 'is-long' : ''}>{phase === 'play' ? q.prompt : 'MMXXVII'}</b>
          {flash && phase === 'play' && <span key={flash.id} className={`rush-flash ${flash.ok ? 'ok' : 'bad'}`}>{flash.text}</span>}
        </div>
        {phase === 'play' ? (
          <div className="rush-opts">
            {q.opts.map((o) => <button key={o} className="rush-opt" onClick={() => pick(o)}>{o}</button>)}
          </div>
        ) : (
          <div className="rush-start">
            {phase === 'over' && <p className="rush-result"><b>{score}</b> correct · {score >= best && score > 0 ? 'new record!' : `best ${best}`}</p>}
            {phase === 'idle' && <p className="rush-result">(It’s 2027, the year of this summit.)</p>}
            <button className="btn btn-red btn-big" onClick={start}>{phase === 'over' ? 'Again' : 'Start · XXX seconds'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
