import Reveal from '../components/Reveal.jsx';
import MosaicSeam from '../mosaic/MosaicSeam.jsx';
import { PassCard } from './Home.jsx';
import { EVENT, FAQS } from '../data/content.js';

/* A plain, fast page for people who only want a ticket. */
export default function Pass() {
  return (
    <>
    <section className="section page-top" data-tone="sepia">
      <div className="wrap pass-page">
        <Reveal className="head center">
          <span className="pill pill-light">Delegate pass</span>
          <h1 className="mega">Get your pass.</h1>
          <p className="lead">{EVENT.name} · the 10th {EVENT.long} · {EVENT.venue}</p>
        </Reveal>
        <PassCard />
        <p className="pass-pending">2027 pricing and registration details are announcing soon. Follow E-Cell MIT Manipal for the official link.</p>
        <div className="faq">
          {FAQS.map((f) => (
            <details key={f.q} className="card">
              <summary>{f.q}<i aria-hidden="true">+</i></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
    <MosaicSeam from="sepia" to="pine" seed={11} />
    </>
  );
}
