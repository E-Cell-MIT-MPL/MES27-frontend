import { useState } from 'react';
import Reveal from './Reveal.jsx';
import { EVENTS, EVENT_FILTERS } from '../data/content.js';
import './events-ascent.css';

/*
 * The events, compact. It shares the agenda's language (linen paper and dot grid, Archivo
 * display type, Newsreader italics, thin sanguine rules, a ridge line) but lays the events
 * out as a grid of plates instead of a route: flagship events are wide, filled plates with
 * the ridge drawn along their foot; the rest are outlined.
 */
const LABEL = { flagship: 'Flagship', summit: 'Summit', competition: 'Competition' };

const Ridge = () => (
  <svg className="ev-ridge" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 52 L48 38 L80 44 L132 20 L168 34 L206 8 L246 30 L284 22 L330 40 L364 32 L400 46" />
  </svg>
);

export default function EventsAscent() {
  const [filter, setFilter] = useState('all');
  const shown = EVENTS.filter((e) => filter === 'all' || e.tags.includes(filter));
  // on phones the small plates pair up two by two; an odd one out stretches to fill its row
  const small = shown.filter((e) => !e.tags.includes('flagship'));
  const oddOut = small.length % 2 ? small[small.length - 1].title : null;

  return (
    <section id="events" className="events-ascent" aria-labelledby="ev-title">
      <header className="ev-head">
        <div>
          <p className="ev-eyebrow">III · Events</p>
          <h2 className="ev-title" id="ev-title">The work of building.</h2>
          <p className="ev-lede">Pitches, case battles, a policy table and a fair full of prototypes. The 2027 line-up and dates are being <b>confirmed</b>.</p>
        </div>
        <div className="ev-filters" role="group" aria-label="Filter events by type">
          {EVENT_FILTERS.map((f) => (
            <button key={f.key} type="button" className="ev-fbtn" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.key === 'all' ? 'All' : f.label}
            </button>
          ))}
          <span className="ev-count">{shown.length} of {EVENTS.length}</span>
        </div>
      </header>

      <ul className={`ev-grid is-${filter}`}>
        {shown.map((e, i) => {
          const flagship = e.tags.includes('flagship');
          return (
            <Reveal as="li" key={e.title} className={`ev-plate${flagship ? ' is-flagship' : ''}${e.title === oddOut ? ' is-odd' : ''}`} delay={i * 50}>
              <div className="ev-top">
                <span className="ev-n">{e.n}</span>
                <span className="ev-tags">{e.tags.map((t) => <span key={t} className="ev-chip" data-t={t}>{LABEL[t]}</span>)}</span>
              </div>
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              {flagship && <Ridge />}
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
