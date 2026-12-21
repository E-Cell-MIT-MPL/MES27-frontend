import Landing from '../landing/Landing.jsx';
import MesxLogo from '../brand/MesxLogo.jsx';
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
        <MesxLogo className="ticket-logo" />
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
 *   landing · speakers · agenda · events · pillars · sponsors · passes ·
 *   gallery · games (with the tower) · FAQ · (footer, in App)
 */
export default function Home() {
  return (
    <>
      <Landing />
      <Marquee items={['MES 2027', 'Edition X', 'NIRMAN', 'MIT Manipal', 'Passes soon', 'Build something']} />

      {/* ---------- speakers (team section) ---------- */}
      <div id="speakers" className="team-section" data-tone="linen">
        <Speakers />
      </div>

      <MosaicSeam from="linen" to="sage" seed={3} />
      {/* ---------- the ascent route, then the events along it ---------- */}
      <div className="team-section is-programme" data-tone="sage">
        <Agenda standalone={false} eyebrow="I · Agenda" />
        <EventsAscent />
      </div>

      <MosaicSeam from="sage" to="grove" seed={2} />
      {/* ---------- Build · Learn · Connect · Launch (from MES X) ---------- */}
      <div className="team-section" data-tone="grove">
        <Pillars />
      </div>

      <MosaicSeam from="grove" to="linen" seed={6} />
      {/* ---------- sponsors (team section) ---------- */}
      <div className="team-section" data-tone="linen">
        <Sponsors />
      </div>

      <MosaicSeam from="linen" to="sanguine" seed={4} />
      {/* ---------- passes ---------- */}
      <section id="tickets" className="section" data-tone="sanguine">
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

      <MosaicSeam from="sanguine" to="parch" seed={7} />
      <GallerySection />
      <MosaicSeam from="parch" to="sepia" seed={9} />
      <ArcadeSection />
      <MosaicSeam from="sepia" to="camo" seed={8} />

      {/* ---------- faq, in the arched window ---------- */}
      <section id="faq" className="section" data-tone="camo">
        <div className="wrap faq-wrap">
          <Reveal className="head">
            <span className="pill pill-light">V · Oraculum</span>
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
      <MosaicSeam from="camo" to="pine" seed={5} />
      <NirmanSecret />
    </>
  );
}
