import { useState } from 'react';
import MosaicSeam from '../mosaic/MosaicSeam.jsx';
import Reveal from '../components/Reveal.jsx';
import { TEAM, TEAM_YEAR } from '../data/content.js';
import { toRoman } from '../game/NumeralRush.jsx';

const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');

function Person({ p, i }) {
  const [broken, setBroken] = useState(false);
  return (
    <Reveal className="person" delay={i * 60}>
      <span className="person-frame">
        {broken ? <span className="person-initials">{initials(p.name)}</span>
          : <img src={p.img} alt={`Portrait of ${p.name}`} loading="lazy" onError={() => setBroken(true)} />}
      </span>
      <h3>{p.name}</h3>
      <p>{p.role}</p>
    </Reveal>
  );
}

export default function Team() {
  const [dept, setDept] = useState('All');
  const shown = dept === 'All' ? TEAM : TEAM.filter((d) => d.dept === dept);

  return (
    <>
      <section className="section page-top" data-tone="linen">
        <div className="wrap">
          <Reveal className="head">
            <span className="pill">Collegium · Team {TEAM_YEAR}</span>
            <h1 className="mega">The builders<br /><em>behind NIRMAN.</em></h1>
            <p className="lead">The students running E-Cell MIT Manipal this year.</p>
          </Reveal>
          <div className="chips" role="tablist" aria-label="Departments">
            {['All', ...TEAM.map((d) => d.dept)].map((d) => (
              <button key={d} role="tab" aria-selected={dept === d} className={`chip ${dept === d ? 'is-on' : ''}`} onClick={() => setDept(d)}>{d}</button>
            ))}
          </div>
        </div>
      </section>
      <MosaicSeam from="linen" to="parch" seed={11} />

      <section className="section team" data-tone="parch">
        <div className="wrap">
          {shown.map((d, di) => (
            <div key={d.dept} className={`dept ${di === 0 && dept === 'All' ? 'dept-board' : ''}`}>
              <h2 className="dept-title"><span>{toRoman(TEAM.indexOf(d) + 1)}</span>{d.dept}</h2>
              <div className="people">
                {d.people.map((p, i) => <Person key={p.name} p={p} i={i} />)}
              </div>
            </div>
          ))}
        </div>
      </section>
      <MosaicSeam from="parch" to="red" seed={12} />

      <section className="section" data-tone="red">
        <div className="wrap cta-row">
          <Reveal className="head">
            <span className="pill pill-light">Join us</span>
            <h2>Want to build with us?</h2>
            <p className="lead">Be part of MIT Manipal’s premier entrepreneurship cell. Start at the summit.</p>
          </Reveal>
          <a className="btn btn-paper btn-big" href="#/about">About E-Cell →</a>
        </div>
      </section>
      <MosaicSeam from="red" to="pine" seed={13} />
    </>
  );
}
