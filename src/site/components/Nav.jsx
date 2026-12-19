import { useEffect, useState } from 'react';
import { EVENT, NAV } from '../data/content.js';

/* Sticky top bar. The pass button is always one tap away. */
export default function Nav({ route }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); }, [route.page, route.section]);

  const active = (to) => {
    const id = to.slice(1);
    return route.page === id || (route.page === 'home' && route.section === id);
  };

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <a className="logo" href="#/" aria-label="MES 2027 home">
        <span className="logo-mark">MES</span><span className="logo-yr">’27</span>
      </a>
      <nav className="nav-links" aria-label="Main">
        {NAV.map((l) => (
          <a key={l.to} href={`#${l.to}`} className={active(l.to) ? 'is-active' : ''}>{l.label}</a>
        ))}
      </nav>
      <a className="btn btn-red nav-cta" href={EVENT.passUrl} >
        Get pass <b>{EVENT.passPrice}</b>
      </a>
      <button className="burger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
        <span /><span /><span />
      </button>
      {open && (
        <div className="drawer">
          {NAV.map((l, i) => (
            <a key={l.to} href={`#${l.to}`} style={{ '--i': i }}>{l.label}</a>
          ))}
          <a href="#/pass" style={{ '--i': NAV.length }}>Pass info</a>
        </div>
      )}
    </header>
  );
}
