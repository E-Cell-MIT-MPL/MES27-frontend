import { useState } from 'react';
import { Icon } from '../components/Icons.jsx';
import { getBest } from '../lib/best.js';
import PitchTank from './PitchTank.jsx';
import ChariotDash from './ChariotDash.jsx';
import MosaicMatch from './MosaicMatch.jsx';
import NumeralRush from './NumeralRush.jsx';

/* LUDI NIRMAN: the arcade. Pick a cartridge, play it in the cabinet. */
const GAMES = [
  { id: 'chariot', n: 'I', name: 'Chariot Dash', latin: 'Circus Maximus', how: 'Swerve left and right, dodge and grab the gold.', icon: 'wheel', fmt: (b) => `${b} pts`, C: ChariotDash },
  { id: 'pitch', n: 'II', name: 'Pitch Tank', latin: 'Certamen', how: 'Stop the needle in the gold, three taps.', icon: 'mic', fmt: (b) => `${b}/120`, C: PitchTank },
  { id: 'mosaic', n: 'III', name: 'Mosaic Match', latin: 'Tessellae', how: 'Flip tiles and find all eight pairs.', icon: 'tiles', fmt: (b) => `${b}s`, C: MosaicMatch },
  { id: 'numerals', n: 'IV', name: 'Numeral Rush', latin: 'Numeri', how: 'Read and write Roman numerals in 30 s.', icon: 'numeral', fmt: (b) => `${b} right`, C: NumeralRush },
];

export default function Arcade() {
  const [cur, setCur] = useState('chariot');
  const [, setTick] = useState(0);
  const g = GAMES.find((x) => x.id === cur);
  const Game = g.C;
  const towerBest = getBest('tower');

  return (
    <div className="ludi">
      <div className="carts" role="tablist" aria-label="Choose a game">
        {GAMES.map((x) => {
          const b = getBest(x.id);
          return (
            <button key={x.id} role="tab" aria-selected={cur === x.id} className={`cart ${cur === x.id ? 'is-on' : ''}`} onClick={() => setCur(x.id)}>
              <span className="cart-n">{x.n}</span>
              <span className="cart-icon"><Icon name={x.icon} size={34} /></span>
              <span className="cart-text"><b>{x.name}</b><small>{x.how}</small></span>
              <span className="cart-best">{b != null && b > 0 ? `Best ${x.fmt(b)}` : 'Play'}</span>
            </button>
          );
        })}
        <a className="cart cart-link" href="#/play">
          <span className="cart-n">V</span>
          <span className="cart-icon"><Icon name="tower" size={34} /></span>
          <span className="cart-text"><b>Tower of NIRMAN</b><small>Stack the tower at the top of the page.</small></span>
          <span className="cart-best">{towerBest ? `Best ${towerBest} fl` : 'Play ↑'}</span>
        </a>
      </div>

      <div className="cabinet">
        <div className="cabinet-plaque"><span>Ludi</span><b>{g.latin}</b><span>{g.n}</span></div>
        <div className="cabinet-screen">
          <Game key={cur} onEnd={() => setTick((t) => t + 1)} />
        </div>
      </div>
    </div>
  );
}
