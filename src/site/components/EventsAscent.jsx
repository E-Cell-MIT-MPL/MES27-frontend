import { useState } from 'react';
import Reveal from './Reveal.jsx';
import { EVENTS, EVENT_FILTERS } from '../data/content.js';
import './events-ascent.css';

/*
 * The events (competitions, showcases and conversations), drawn in the same language as
 * the Ascent Route agenda just above it: linen paper with the blueprint dot grid, Archivo
 * display type, Newsreader italics, thin sanguine rules and a route line with a node per event.
 * Flagship events get a filled node.
 */
const LABEL = { flagship: 'Flagship', summit: 'Summit', competition: 'Competition' };

export default function EventsAscent() {
  const [filter, setFilter] = useState('all');
  const shown = EVENTS.filter((e) => filter === 'all' || e.tags.includes(filter));
  const current = EVENT_FILTERS.find((f) => f.key === filter);

  return (
    <section id="events" className="events-ascent" aria-labelledby="ea-title">
      <header className="ea-head">
        <p className="ea-eyebrow">II · Events</p>
        <h2 className="ea-title" id="ea-title">The work<br />of building.</h2>
        <p className="ea-lede">Pitches, case battles, a policy table and a fair full of prototypes. The 2027 line-up and dates are being <b>confirmed</b>.</p>
      </header>

      <div className="ea-filters" role="group" aria-label="Filter events by type">
        <span className="ea-filters-label">Filter</span>
        {EVENT_FILTERS.map((f) => (
          <button key={f.key} type="button" className="ea-fbtn" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
            {f.key === 'all' ? 'All' : f.label}
          </button>
        ))}
        <span className="ea-count">{shown.length} {shown.length === 1 ? 'event' : 'events'}</span>
      </div>

      <div className="ea-sub" aria-live="polite"><h3>{filter === 'all' ? 'Every event' : current.label}</h3><span>{shown.length} of {EVENTS.length}</span></div>

      <ol className="ea-list">
        {shown.map((e, i) => (
          <Reveal as="li" key={e.title} className={`ea-event${e.tags.includes('flagship') ? ' is-flagship' : ''}`} delay={i * 60}>
            <span className="ea-node" aria-hidden="true" />
            <span className="ea-n">{e.n}</span>
            <div className="ea-body">
              <h4>{e.title}</h4>
              <p>{e.text}</p>
            </div>
            <span className="ea-tags">
              {e.tags.map((t) => <span key={t} className="ea-chip" data-t={t}>{LABEL[t]}</span>)}
            </span>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
