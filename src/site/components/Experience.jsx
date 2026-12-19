import { useEffect, useState } from 'react';
import Arcade from '../game/Arcade.jsx';

const photos = [
  'An auditorium full of ideas',
  'Students working together on campus',
  'A founder pitching on stage',
  'A crowd at dusk',
  'The energy of a closing celebration',
  'A team refining their idea',
];
const stages = [
  { n: '01', title: 'The spark', text: 'Every venture begins as a small, stubborn question.' },
  { n: '02', title: 'The sketch', text: 'Draw a line from possibility to a plan.' },
  { n: '03', title: 'The making', text: 'Find your people. Test, break, reshape, build.' },
  { n: '04', title: 'The city', text: 'Make something bigger than its first idea.' },
];
const KEY = 'nirman-visitor-stones';
function readStones() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }
export default function Experience() {
  const [stage, setStage] = useState(0);
  const [stones, setStones] = useState(readStones);
  const [idea, setIdea] = useState('');
  const [secret, setSecret] = useState(false);
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    let word = '';
    const onKey = e => {
      if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
      if (e.key === 'Escape') { setSecret(false); setPhoto(null); return; }
      word = (word + e.key.toLowerCase()).slice(-6);
      if (word === 'nirman') { setSecret(true); word = ''; }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const addStone = e => {
    e.preventDefault();
    const value = idea.trim().slice(0, 100);
    if (!value) return;
    const next = [...stones, value].slice(-24);
    setStones(next); setIdea('');
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };
  return <>
    <section id="blueprint" data-tone="linen" className="unified-blueprint">
      <div className="wrap">
        <div className="unified-kicker">THE NIRMAN IDEA / 001</div>
        <div className="unified-blue-head"><h2>Nothing begins <em>finished.</em></h2><p>Nirman means creation. Choose each phase to see how a question becomes a movement.</p></div>
        <div className="unified-build">
          <div className="unified-build-art" aria-label={'Build phase: ' + stages[stage].title}>
            <span className="unified-grid" />
            <div className={'unified-shape stage-' + stage}><i/><i/><i/><i/></div>
            <span className="unified-coordinate">13.35° N / 74.79° E<br/>MANIPAL · INDIA</span>
            <span className="unified-phase">0{stage + 1} / 04</span>
          </div>
          <div className="unified-build-steps">{stages.map((s, i) => <button key={s.n} type="button" className={stage === i ? 'is-active' : ''} onClick={() => setStage(i)}><span>{s.n}</span><strong>{s.title}</strong><small>{s.text}</small></button>)}</div>
        </div>
      </div>
    </section>
    <section id="arcade" data-tone="pine" className="unified-arcade">
      <div className="wrap"><div className="unified-kicker">A LITTLE PLAY / 002</div><div className="unified-section-head"><h2>Ideas need <em>reflexes.</em></h2><p>Five playable experiments. Try a pitch, race a chariot, match the mosaic, decode numerals, or return to your tower.</p></div><Arcade /></div>
    </section>
    <section id="gallery" data-tone="linen" className="unified-gallery"><div className="wrap"><div className="unified-kicker">THE VISION / 004</div><div className="unified-section-head"><h2>Picture the <em>possibility.</em></h2><p>An imagined glimpse of the energy behind Nirman. Concept artwork; 2027 photography will follow.</p></div><div className="unified-photo-grid">{photos.map((alt,i)=><button type="button" key={alt} onClick={()=>setPhoto([i,alt])} aria-label={'View artwork: '+alt}><span className={"unified-art art-"+i} role="img" aria-label={alt} /><span className="unified-art-index">0{i+1} ↗</span></button>)}</div></div></section>
    <section id="wall" data-tone="olive" className="unified-wall"><div className="wrap"><div className="unified-kicker">THE CITY WALL / 005</div><div className="unified-section-head"><h2>Leave a mark.</h2><p>What will you build? Lay a stone on this wall. Your message stays in this browser.</p></div><form onSubmit={addStone}><label htmlFor="stone-idea">Your next big idea</label><div><input id="stone-idea" value={idea} onChange={e=>setIdea(e.target.value)} maxLength={100} placeholder="I want to build..." /><button type="submit">Lay your stone ↗</button></div></form><div className="unified-stones">{stones.length ? stones.map((s,i)=><span key={i}>{s}</span>) : <span className="empty">The first stone is yours.</span>}</div></div></section>
    {photo && <div className="unified-lightbox" role="dialog" aria-modal="true" aria-label="Gallery artwork" onClick={()=>setPhoto(null)}><button type="button" onClick={()=>setPhoto(null)} aria-label="Close photo">×</button><div className={"unified-art art-"+photo[0]} role="img" aria-label={photo[1]} /></div>}
    {secret && <div className="unified-secret" role="dialog" aria-modal="true" aria-label="Nirman secret" onClick={()=>setSecret(false)}><div><button type="button" onClick={()=>setSecret(false)} aria-label="Close secret">×</button><span>YOU FOUND THE FOUNDATION</span><strong>Every city begins<br/>with a secret.</strong><p>Build boldly. Break kindly. Begin again.</p><small>Type NIRMAN anywhere to return.</small></div></div>}
  </>;
}
