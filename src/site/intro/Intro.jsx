import { useCallback, useEffect, useRef, useState } from 'react';
import MesOpening from '../../components/mes/opening/MesOpening';
import { mesOpeningEditions } from '../../data/mesOpening';
import { createOriginFilm } from './originFilm.js';
import wordmark from './wordmark-light.webp';
import './intro.css';

/*
 * The intro that plays over the site on arrival, in three parts:
 *   1. the MES 01 → X opening film (src/components/mes/opening), which ends on a resting star;
 *   2. the origin from MES X (MESX_V1): that same star is pulled forward, breaks into rays,
 *      draws a ridge of peaks and builds the MES X wordmark;
 *   3. the light lifts away and the tower-game landing page underneath takes over.
 * "Skip intro" or Esc jumps straight to the landing page.
 */
const HOLD_MS = 1400; // how long the finished wordmark stays before the landing page opens
const LEAVE_MS = 1000; // fade from the intro into the landing page

export default function Intro({ onOpen, onDone }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const identity = useRef(null);
  const film = useRef(null);
  const timers = useRef([]);
  const [phase, setPhase] = useState('film'); // film → origin → leaving

  const leave = useCallback(() => {
    setPhase((cur) => {
      if (cur === 'leaving') return cur;
      window.scrollTo(0, 0);
      onOpen?.(); // the tower game starts under the fading light
      timers.current.push(setTimeout(() => onDone?.(), LEAVE_MS));
      return 'leaving';
    });
  }, [onOpen, onDone]);

  // set up the origin canvas once
  useEffect(() => {
    const el = root.current;
    film.current = createOriginFilm(canvas.current, {
      identity: identity.current,
      onProgress: ({ idO, idReveal, idGlow, lineOut }) => {
        el.style.setProperty('--id-o', idO.toFixed(3));
        el.style.setProperty('--id-reveal', idReveal.toFixed(3));
        el.style.setProperty('--id-glow', idGlow.toFixed(3));
        el.style.setProperty('--line-out', lineOut.toFixed(3));
      },
    });
    const onKey = (e) => { if (e.key === 'Escape') leave(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      timers.current.forEach(clearTimeout);
      film.current?.destroy();
    };
  }, [leave]);

  // the opening film has settled on its star: hand the star to the origin
  const onFilmDone = useCallback(() => {
    setPhase((cur) => {
      if (cur !== 'film') return cur;
      film.current?.play(() => timers.current.push(setTimeout(leave, HOLD_MS)));
      return 'origin';
    });
  }, [leave]);

  return (
    <div ref={root} className={`intro is-${phase}`} role="dialog" aria-label="MES X 2027 intro">
      <div className="intro-film"><MesOpening editions={mesOpeningEditions} onDone={onFilmDone} /></div>
      <canvas ref={canvas} className="intro-origin" aria-hidden="true" />
      <div className="intro-identity">
        <img ref={identity} src={wordmark} alt="MES X, Manipal Entrepreneurship Summit 2027" width="748" height="260" />
      </div>
      <button type="button" className="intro-skip" onClick={leave}>Skip intro</button>
    </div>
  );
}
