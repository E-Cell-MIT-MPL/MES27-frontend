import Reveal from './Reveal.jsx';
import { toRoman } from '../game/NumeralRush.jsx';
import { DAYS, DECADE, PILLARS } from '../data/content.js';
import './summit-ascent.css';

/*
 * The summit, drawn in the same language as the Ascent Route agenda just above it:
 * linen paper with the blueprint dot grid, Archivo display type, Newsreader italics and
 * thin sanguine rules. The agenda climbs to 2,027 m; this is what is waiting at the top.
 */
export default function SummitAscent() {
  return (
    <section id="summit" className="summit-ascent" aria-labelledby="sa-title">
      <header className="sa-head">
        <p className="sa-eyebrow">II · The summit</p>
        <h2 className="sa-title" id="sa-title">Three days.<br />One city<br />to build.</h2>
        <p className="sa-lede">The 10th Manipal Entrepreneurship Summit. Founders, ideas and the people who <b>back</b> them, all in one place.</p>
      </header>

      <dl className="sa-facts">
        {DECADE.map(({ v, k }, i) => (
          <Reveal key={k} className="sa-fact" delay={i * 70}><dt>{k}</dt><dd>{v}</dd></Reveal>
        ))}
      </dl>

      <Reveal className="sa-editions" aria-label="Ten editions, this is the tenth">
        <div className="sa-line" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className={i === 9 ? 'is-now' : ''}><i />{toRoman(i + 1)}</span>
          ))}
        </div>
        <p className="sa-note">Ten editions. <b>This is the tenth.</b></p>
      </Reveal>

      <div className="sa-days">
        {DAYS.map((d, i) => (
          <Reveal key={d.day} className="sa-day" delay={i * 90}>
            <p className="sa-day-top"><span>Day 0{i + 1}</span><span className="sa-chip">{d.tag}</span></p>
            <h3>{d.title}{d.extra && <em> {d.extra}</em>}</h3>
            <p>{d.text}</p>
          </Reveal>
        ))}
      </div>

      <div className="sa-pillars">
        <p className="sa-sub">What you leave with</p>
        {PILLARS.map((p, i) => (
          <Reveal key={p.n} className="sa-pillar" delay={i * 80}>
            <span className="sa-pn">0{i + 1}</span><h3>{p.title}</h3><p>{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
