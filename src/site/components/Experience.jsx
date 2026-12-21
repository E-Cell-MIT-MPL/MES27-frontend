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

/* VI · the games: four quick Roman mini-games plus the tower at the top of the page */
export function ArcadeSection() {
  return (
    <section id="arcade" data-tone="sepia" className="unified-arcade">
      <div className="wrap">
        <div className="unified-kicker">A LITTLE PLAY</div>
        <div className="unified-section-head arcade-head">
          <h2>Ideas need <em>reflexes.</em></h2>
          <p>Start with the Tower of NIRMAN, or pick another game. Your best scores stay in this browser.</p>
        </div>
        <p className="arcade-hint">Swipe for more games →</p>
        <Arcade />
      </div>
    </section>
  );
}

/* VII · picture the possibility: concept artwork with a lightbox */
export function GallerySection() {
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setPhoto(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return <>
    <section id="gallery" data-tone="parch" className="unified-gallery"><div className="wrap"><div className="unified-kicker">THE VISION</div><div className="unified-section-head"><h2>Picture the <em>possibility.</em></h2><p>An imagined glimpse of the energy behind Nirman. Concept artwork; 2027 photography will follow.</p></div><div className="unified-photo-grid">{photos.map((alt,i)=><button type="button" key={alt} onClick={()=>setPhoto([i,alt])} aria-label={'View artwork: '+alt}><span className={"unified-art art-"+i} role="img" aria-label={alt} /><span className="unified-art-index">0{i+1} ↗</span></button>)}</div></div></section>
    {photo && <div className="unified-lightbox" role="dialog" aria-modal="true" aria-label="Gallery artwork" onClick={()=>setPhoto(null)}><button type="button" onClick={()=>setPhoto(null)} aria-label="Close photo">×</button><div className={"unified-art art-"+photo[0]} role="img" aria-label={photo[1]} /></div>}
  </>;
}

/* Type NIRMAN anywhere on the page for a small secret. */
export function NirmanSecret() {
  const [secret, setSecret] = useState(false);
  useEffect(() => {
    let word = '';
    const onKey = e => {
      if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
      if (e.key === 'Escape') { setSecret(false); return; }
      word = (word + e.key.toLowerCase()).slice(-6);
      if (word === 'nirman') { setSecret(true); word = ''; }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (secret ? <div className="unified-secret" role="dialog" aria-modal="true" aria-label="Nirman secret" onClick={()=>setSecret(false)}><div><button type="button" onClick={()=>setSecret(false)} aria-label="Close secret">×</button><span>YOU FOUND THE FOUNDATION</span><strong>Every city begins<br/>with a secret.</strong><p>Build boldly. Break kindly. Begin again.</p><small>Type NIRMAN anywhere to return.</small></div></div> : null);
}
