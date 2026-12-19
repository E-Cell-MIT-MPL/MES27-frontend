import TowerGame from '../game/TowerGame.jsx';
import Experience from '../components/Experience.jsx';
import Marquee from '../components/Marquee.jsx';
import MosaicSeam from '../mosaic/MosaicSeam.jsx';
import Events from '../components/Events.jsx';
import { toRoman } from '../game/NumeralRush.jsx';
import Reveal from '../components/Reveal.jsx';
import { Icon } from '../components/Icons.jsx';
import { DAYS, DECADE, EVENT, FAQS, PERKS, PILLARS } from '../data/content.js';
// Sections built by the MES27 team (one folder each in src/)
import Speakers from '../../speakers/Speakers.jsx';
import Agenda from '../../agenda/Agenda.jsx';
import Sponsors from '../../sponsors/Sponsors.jsx';
// Program pillars from the MES X site (MESX_V1)
import Pillars from '../pillars/Pillars.jsx';

const DAY_ICONS = ['arch', 'mic', 'tent'];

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

export default function Home() {
  return (
    <>
      {/* The MES 01 → X opening film now plays in the arrival intro (src/site/intro) */}
      <TowerGame />
      <Marquee items={['MES 2027', 'Edition X', 'NIRMAN', 'MIT Manipal', 'Passes soon', 'Build something']} />

      {/* ---------- Build · Learn · Connect · Launch (from MES X) ---------- */}
      <div className="team-section" data-tone="sepia">
        <Pillars />
      </div>
      <MosaicSeam from="sepia" to="linen" seed={2} />

      {/* ---------- the summit ---------- */}
      <section id="summit" className="section" data-tone="linen">
        <div className="wrap">
          <Reveal className="head">
            <span className="pill">I · Conventus</span>
            <h2>Three days.<br />One city to build.</h2>
            <p className="lead">The 10th Manipal Entrepreneurship Summit. Founders, ideas and the people who back them, all in one place.</p>
          </Reveal>
          <div className="facts">
            {DECADE.map(({ v, k }, i) => (
              <Reveal key={k} className="fact" delay={i * 70}><b>{v}</b><span>{k}</span></Reveal>
            ))}
          </div>
          <Reveal className="rings">
            {Array.from({ length: 10 }, (_, i) => <span key={i} className={i === 9 ? 'is-now' : ''}>{toRoman(i + 1)}</span>)}
            <small>Decem editiones · this is the tenth</small>
          </Reveal>
          <div className="days">
            {DAYS.map((d, i) => (
              <Reveal key={d.day} className="summit-day card" delay={i * 90}>
                <span className="day-num">Dies {d.day}</span>
                <span className="day-icon"><Icon name={DAY_ICONS[i]} size={44} /></span>
                <span className="pill">{d.tag}</span>
                <h3>{d.title}{d.extra && <em> {d.extra}</em>}</h3>
                <p>{d.text}</p>
              </Reveal>
            ))}
          </div>
          <div className="pillars">
            {PILLARS.map((p, i) => (
              <Reveal key={p.n} className="pillar" delay={i * 80}>
                <span>{p.n}</span><h3>{p.title}</h3><p>{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <MosaicSeam from="linen" to="parch" seed={1} />
      {/* ---------- events ---------- */}
      <section id="events" className="section" data-tone="parch">
        <div className="wrap">
          <Reveal className="head">
            <span className="pill">II · Certamina</span>
            <h2>The work<br />of building.</h2>
            <p className="lead">Pitches, case battles, a policy table and a fair full of prototypes. The 2027 line-up and dates are being confirmed.</p>
          </Reveal>
          <Events />
        </div>
      </section>

      <MosaicSeam from="parch" to="red" seed={6} />
      {/* ---------- speakers (team section) ---------- */}
      <div id="speakers" className="team-section" data-tone="red">
        <Speakers />
      </div>

      <MosaicSeam from="red" to="linen" seed={3} />
      {/* ---------- agenda (team section) ---------- */}
      <div className="team-section" data-tone="linen">
        <Agenda standalone={false} />
      </div>

      <MosaicSeam from="linen" to="sepia" seed={7} />
      {/* ---------- pass ---------- */}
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

      <MosaicSeam from="sepia" to="linen" seed={4} />
      {/* ---------- sponsors (team section) ---------- */}
      <div className="team-section" data-tone="linen">
        <Sponsors />
      </div>

      <MosaicSeam from="linen" to="olive" seed={8} />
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

      <Experience />
      <MosaicSeam from="olive" to="pine" seed={5} />
    </>
  );
}
