import Reveal from '../components/Reveal.jsx';
import MosaicSeam from '../mosaic/MosaicSeam.jsx';
import { Icon } from '../components/Icons.jsx';
import { ABOUT, EVENT } from '../data/content.js';
import { toRoman } from '../game/NumeralRush.jsx';

const ICONS = ['people', 'book', 'door'];

export default function About() {
  return (
    <>
      <section className="section page-top" data-tone="linen">
        <div className="wrap">
          <Reveal className="head">
            <span className="pill">{ABOUT.kicker}</span>
            <h1 className="mega">From an idea<br /><em>to an ecosystem.</em></h1>
            <p className="lead">{ABOUT.intro}</p>
          </Reveal>
        </div>
      </section>
      <MosaicSeam from="linen" to="parch" seed={11} />

      <section className="section" data-tone="parch">
        <div className="wrap two">
          <Reveal className="head">
            <span className="pill">Why we exist</span>
            <h2>{ABOUT.whyTitle}</h2>
          </Reveal>
          <Reveal delay={80}>
            {ABOUT.why.map((p) => <p key={p} className="body-lg">{p}</p>)}
          </Reveal>
        </div>
        <div className="wrap three">
          {ABOUT.three.map((t, i) => (
            <Reveal key={t.n} className="card three-card" delay={i * 90}>
              <span className="three-icon"><Icon name={ICONS[i]} size={46} /></span>
              <span className="three-n">{t.n}</span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <MosaicSeam from="parch" to="olive" seed={12} />

      <section className="section" data-tone="olive">
        <div className="wrap">
          <Reveal className="head center">
            <span className="pill">The bridge</span>
            <h2>{ABOUT.bridgeTitle}</h2>
            <p className="lead">{ABOUT.bridge}</p>
          </Reveal>
          <div className="bridge">
            <Reveal className="bridge-end card"><b>Students</b><span>Ideas, curiosity and the ambition to build something.</span></Reveal>
            <Reveal className="bridge-arch" delay={80}>
              <Icon name="arch" size={64} />
              <b>E-Cell</b><span>MIT Manipal</span>
            </Reveal>
            <div className="bridge-nodes">
              {ABOUT.bridgeNodes.map((n, i) => (
                <Reveal key={n.title} className="card bridge-node" delay={120 + i * 70}>
                  <span>{toRoman(i + 1)}</span><b>{n.title}</b><small>{n.text}</small>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="timeline">
            {ABOUT.timeline.map((t, i) => (
              <Reveal key={t.year} className="tl" delay={i * 90}><b>{t.year}</b><em>{toRoman(Number(t.year))}</em><span>{t.text}</span></Reveal>
            ))}
          </div>
        </div>
      </section>
      <MosaicSeam from="olive" to="red" seed={13} />

      <section className="section" data-tone="red">
        <div className="wrap two">
          <Reveal className="head">
            <span className="pill pill-light">Our flagship</span>
            <h2>MES: the experience that defines us.</h2>
            <a className="btn btn-red" href={EVENT.passUrl} >Get your MES pass {EVENT.passPrice} ↗</a>
          </Reveal>
          <Reveal delay={80}>
            {ABOUT.mes.map((p) => <p key={p} className="body-lg">{p}</p>)}
          </Reveal>
        </div>
      </section>
      <MosaicSeam from="red" to="sepia" seed={14} />

      <section className="section" data-tone="sepia">
        <div className="wrap cta-row">
          <Reveal className="head">
            <span className="pill pill-light">The people</span>
            <h2>Meet the people behind E-Cell.</h2>
          </Reveal>
          <a className="btn btn-paper btn-big" href="#/team">Meet the team →</a>
        </div>
      </section>
      <MosaicSeam from="sepia" to="pine" seed={15} />
    </>
  );
}
