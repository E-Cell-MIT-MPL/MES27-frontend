import { EVENT } from '../data/content.js';
import MesxLogo from '../brand/MesxLogo.jsx';
import './landing.css';

/*
 * The landing page: warm sand, not bright paper. The summit's name and promise on the left,
 * three photographs from MES 2026 on the right. The Tower of NIRMAN game now lives in the
 * games section (src/site/game/Arcade.jsx).
 */
const PHOTOS = [
  { src: '/mes/opening/edition-03.webp', alt: 'The MES 2026 crowd gathered around the circle at night', cap: 'MES 2026 · Opening night' },
  { src: '/mes/opening/edition-01.webp', alt: 'A full auditorium at the Manipal Entrepreneurship Summit 2026', cap: 'Main stage' },
  { src: '/mes/opening/edition-09.webp', alt: 'Delegates under the colonnade at MES 2026', cap: 'The community' },
];

export default function Landing() {
  return (
    <section id="play" className="landing" data-tone="sepia" aria-labelledby="landing-title">
      {/* the opening film's resting star, still glowing behind the page */}
      <div className="landing-star" aria-hidden="true"><i /></div>
      <div className="wrap landing-grid">
        <div className="landing-copy">
          <h1 className="landing-title" id="landing-title"><MesxLogo on="dark" className="landing-logo" alt="MES X 2027" /></h1>
          <p className="landing-eyebrow">Manipal Entrepreneurship Summit 2027 · Edition {EVENT.edition}</p>
          <p className="landing-theme">Theme · <b>NIRMAN</b></p>
          <p className="landing-tag">{EVENT.tagline}</p>
          <p className="landing-sub">The 10th Manipal Entrepreneurship Summit. Three days of founders, ideas and the people who back them.</p>
          <dl className="landing-facts">
            <div><dt>Edition</dt><dd>X</dd></div>
            <div><dt>Days</dt><dd>III</dd></div>
            <div><dt>When</dt><dd className="small">{EVENT.dates}</dd></div>
          </dl>
          <div className="landing-ctas">
            <a className="landing-btn is-solid" href={EVENT.passUrl}>Get your pass ↗</a>
            <a className="landing-btn" href="#/agenda">See the agenda</a>
          </div>
          <div className="landing-editions" aria-label="Ten editions, this is the tenth">
            {['01', '02', '03', '04', '05', '06', '07', '08', '09'].map((n) => <span key={n}>{n}</span>)}
            <span className="is-now">X</span>
          </div>
          <p className="landing-imagined">Everything that exists was once imagined.</p>
          <a className="landing-play" href="#/arcade">Fancy a break? Build the Tower of NIRMAN in the games ↓</a>
        </div>

        <div className="landing-photos" aria-label="Photos from MES 2026">
          {PHOTOS.map((p, i) => (
            <figure key={p.src} className={`landing-photo p${i}`}>
              <img src={p.src} alt={p.alt} width="1600" height="900" loading={i ? 'lazy' : 'eager'} />
              <figcaption>{p.cap}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
