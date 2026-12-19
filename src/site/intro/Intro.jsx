import { useCallback, useEffect, useRef, useState } from 'react';
import MesOpening from '../../components/mes/opening/MesOpening';
import { mesOpeningEditions } from '../../data/mesOpening';
import './intro.css';

/*
 * The intro that plays over the site on arrival: the MES 01 → X opening film from the team
 * repo (src/components/mes/opening). When it settles on its resting star, the tagline has a
 * moment on screen and the intro fades into the tower-game landing page underneath.
 * "Skip intro" or Esc jumps straight to the landing page.
 */
const HOLD_MS = 1600; // the resting star and tagline stay this long before the landing page opens
const LEAVE_MS = 1000; // fade from the intro into the landing page

export default function Intro({ onOpen, onDone }) {
  const timers = useRef([]);
  const [phase, setPhase] = useState('film'); // film → leaving

  const leave = useCallback(() => {
    setPhase((cur) => {
      if (cur === 'leaving') return cur;
      window.scrollTo(0, 0);
      onOpen?.(); // the tower game starts under the fading intro
      timers.current.push(setTimeout(() => onDone?.(), LEAVE_MS));
      return 'leaving';
    });
  }, [onOpen, onDone]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') leave(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      timers.current.forEach(clearTimeout);
    };
  }, [leave]);

  // the film has settled on its star: hold for a moment, then open the landing page
  const onFilmDone = useCallback(() => {
    timers.current.push(setTimeout(leave, HOLD_MS));
  }, [leave]);

  return (
    <div className={`intro is-${phase}`} role="dialog" aria-label="MES 2027 intro">
      <div className="intro-film"><MesOpening editions={mesOpeningEditions} onDone={onFilmDone} /></div>
      <button type="button" className="intro-skip" onClick={leave}>Skip intro</button>
    </div>
  );
}
