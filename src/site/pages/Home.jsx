import TowerGame from '../game/TowerGame.jsx';
import { ArcadeSection, GallerySection, NirmanSecret } from '../components/Experience.jsx';
import EventsAscent from '../components/EventsAscent.jsx';
import Marquee from '../components/Marquee.jsx';
import MosaicSeam from '../mosaic/MosaicSeam.jsx';
import { toRoman } from '../game/NumeralRush.jsx';
import Reveal from '../components/Reveal.jsx';
import { EVENT, FAQS, PERKS } from '../data/content.js';
// Sections built by the MES27 team (one folder each in src/)
import Speakers from '../../speakers/Speakers.jsx';
import Agenda from '../../agenda/Agenda.jsx';
import Sponsors from '../../sponsors/Sponsors.jsx';
// Program pillars from the MES X site (MESX_V1)
import Pillars from '../pillars/Pillars.jsx';

export function PassCard() {
  return (
    <div className="ticket">
      <div className="ticket-main">
        <span className="pill pill-dark">Delegate pass</span>
        <p className="ticket-price">{EVENT.passPrice}</p>
        <p className="ticket-name">{EVENT.name} · NIRMAN</p>
        <p className="ticket-meta">{EVENT.venue} · {EVENT.dates}</p>
      </div>
      <div className="ticket-stub">
        <a className="btn btn-red btn-big" href={EVENT.passUrl} >Pass details ↗</a>
        <span>2027 pass details will be announced here</span>
      </div>
    </div>
  );
}

/*
 * Home page, top to bottom (the arrival intro plays over it first, see src/site/intro):
 *   tower-game landing · pillars · agenda · events · speakers · sponsors · passes ·
 *   gallery · games · FAQ · (fade) · (footer, in App)
 */
export default function Home() {
  return (
    <>
      <TowerGame />
      <Marquee items={['MES 2027', 'Edition X', 'NIRMAN', 'MIT Manipal', 'Passes soon', 'Build something']} />

      {/* ---------- Build · Learn · Connect · Launch (from MES X) ---------- */}
      <div className="team-section" data-tone="sepia">
        <Pillars />
      </div>
      <MosaicSeam from="sepia" to="linen" seed={2} />

      {/* ---------- the ascent route, then the events along it ---------- */}
      <div className="team-section" data-tone="linen">
        <Agenda standalone={false} eyebrow="I · Agenda" />
        <EventsAscent />
      </div>

      <MosaicSeam from="linen" to="red" seed={6} />
      {/* ---------- speakers (team section) ---------- */}
      <div id="speakers" className="team-section" data-tone="red">
        <Speakers />
      </div>

      <MosaicSeam from="red" to="linen" seed={3} />
      {/* ---------- sponsors (team section) ---------- */}
      <div className="team-section" data-tone="linen">
        <Sponsors />
      </div>

      <MosaicSeam from="linen" to="sepia" seed={4} />
      {/* ---------- passes ---------- */}
      <section id="tickets" className="section" data-tone="sepia">
        <div className="wrap">
          <Reveal className="head center">
            <span className="pill pill-light">IV · Tessera</span>
            <h2>One pass. Every gate.</h2>
          </Reveal>
          <Reveal delay={80}><PassCard /></Reveal>
          <ul className="perks">
            {PERKS.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <p className="pass-pending">Pass pricing and registration details are announcing soon. Follow E-Cell MIT Manipal for the official release.</p>
        </div>
      </section>

      <MosaicSeam from="sepia" to="linen" seed={7} />
      <GallerySection />
      <MosaicSeam from="linen" to="pine" seed={9} />
      <ArcadeSection />
      <MosaicSeam from="pine" to="olive" seed={8} />

      {/* ---------- faq, in the arched window ---------- */}
      <section id="faq" className="section" data-tone="olive">
        <div className="wrap faq-wrap">
          <Reveal className="head">
            <span className="pill">V · Oraculum</span>
            <h2>Quick answers.</h2>
            <p className="lead">Ask the oracle. Anything else, write to <a href={`mailto:${EVENT.mail}`}>{EVENT.mail}</a>.</p>
          </Reveal>
          <Reveal delay={80} className="cabinet oracle">
            <div className="cabinet-plaque"><span>Oraculum</span><b>Responsa</b><span>{toRoman(FAQS.length)}</span></div>
            <div className="cabinet-screen faq" data-tone="linen">
            {FAQS.map((f, i) => (
              <details key={f.q} className="card">
                <summary><span className="faq-n">{toRoman(i + 1)}</span>{f.q}<i aria-hidden="true">+</i></summary>
                <p>{f.a}</p>
              </details>
            ))}
            </div>
          </Reveal>
        </div>
      </section>
      {/* the FAQ's light green fades smoothly into the footer's pine */}
      <div className="tone-fade" aria-hidden="true" />
      <NirmanSecret />
    </>
  );
}
