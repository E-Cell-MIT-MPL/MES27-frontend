import { useState } from 'react';
import Reveal from './Reveal.jsx';
import { EVENTS, EVENT_FILTERS } from '../data/content.js';

/* Certamina: the summit's events, filterable by kind. */
export default function Events() {
  const [filter, setFilter] = useState('all');
  const shown = EVENTS.filter((e) => filter === 'all' || e.tags.includes(filter));
  return (
    <>
      <div className="chips events-chips" role="group" aria-label="Filter events">
        {EVENT_FILTERS.map((f) => (
          <button key={f.key} type="button" className={`chip${filter === f.key ? ' is-on' : ''}`} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className="events">
        {shown.map((e, i) => (
          <Reveal key={e.title} className="event card" delay={i * 50}>
            <div className="event-top">
              <span className="event-n">{e.n}</span>
              <span className="event-tags">{e.tags.join(' · ')}</span>
            </div>
            <h3>{e.title}</h3>
            <p>{e.text}</p>
          </Reveal>
        ))}
      </div>
    </>
  );
}
