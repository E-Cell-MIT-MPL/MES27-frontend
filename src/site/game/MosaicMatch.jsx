import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icons.jsx';
import { sfx } from '../lib/sound.js';
import { getBest, saveBest } from '../lib/best.js';

/* MOSAIC MATCH: flip the tesserae, find the eight Roman pairs.
   Fewer seconds = better. */

const SYMBOLS = [
  { id: 'arch', c: '#963232' }, { id: 'column', c: '#5A6236' }, { id: 'laurel', c: '#87875A' }, { id: 'coin', c: '#A68F57' },
  { id: 'helmet', c: '#2D0000' }, { id: 'amphora', c: '#B45A5A' }, { id: 'shield', c: '#1E230F' }, { id: 'torch', c: '#D6C28E' },
];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const deal = () => shuffle([...SYMBOLS, ...SYMBOLS]).map((s, i) => ({ ...s, key: i }));

export default function MosaicMatch({ onEnd }) {
  const [deck, setDeck] = useState(deal);
  const [open, setOpen] = useState([]);       // indices face up (unmatched)
  const [done, setDone] = useState({});       // id -> true
  const [moves, setMoves] = useState(0);
  const [t0, setT0] = useState(null);
  const [now, setNow] = useState(0);
  const [won, setWon] = useState(null);
  const [best, setBest] = useState(() => getBest('mosaic'));
  const lock = useRef(false);

  useEffect(() => {
    if (!t0 || won != null) return undefined;
    const iv = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(iv);
  }, [t0, won]);

  const secs = won != null ? won : t0 ? (now - t0) / 1000 : 0;

  const flip = (i) => {
    if (lock.current || open.includes(i) || done[deck[i].id] || won != null) return;
    if (!t0) { setT0(performance.now()); setNow(performance.now()); }
    sfx('tick');
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next;
    if (deck[a].id === deck[b].id) {
      const d = { ...done, [deck[a].id]: true };
      setDone(d);
      setOpen([]);
      sfx('perfect', Object.keys(d).length);
      if (Object.keys(d).length === SYMBOLS.length) {
        const s = Math.round(((performance.now() - (t0 || performance.now())) / 1000) * 10) / 10;
        setWon(s);
        if (saveBest('mosaic', s, true)) setBest(s);
        sfx('landmark');
        onEnd && onEnd();
      }
    } else {
      lock.current = true;
      setTimeout(() => { setOpen([]); lock.current = false; }, 650);
    }
  };

  const reset = () => { setDeck(deal()); setOpen([]); setDone({}); setMoves(0); setT0(null); setWon(null); };

  return (
    <div className="mini">
      <div className="mini-head">
        <h3>Mosaic Match</h3>
        <p>Flip two tiles at a time. Find all eight Roman pairs, fast.</p>
      </div>
      <div className="mosaic-bar">
        <span>⌛ {secs.toFixed(1)}s</span>
        <span>Moves {moves}</span>
        <span>Best {best != null ? `${best}s` : '—'}</span>
      </div>
      <div className="mosaic">
        {deck.map((t, i) => {
          const up = open.includes(i) || done[t.id];
          return (
            <button key={t.key} className={`tile ${up ? 'is-up' : ''} ${done[t.id] ? 'is-done' : ''}`} onClick={() => flip(i)} aria-label={up ? t.id : 'Hidden tile'}>
              <span className="tile-inner">
                <span className="tile-back" />
                <span className="tile-front" style={{ color: t.c }}><Icon name={t.id} size={40} /></span>
              </span>
            </button>
          );
        })}
        {won != null && (
          <div className="mini-overlay mosaic-win">
            <b className="mini-big">{won}s</b>
            <span>{moves} moves · {best === won ? 'New record!' : `Best ${best}s`}</span>
            <button className="btn btn-red" onClick={reset}>Lay a new mosaic</button>
          </div>
        )}
      </div>
    </div>
  );
}
