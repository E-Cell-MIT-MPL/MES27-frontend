import { EVENT, NAV, ORGANISERS, PAGES } from './footerData.js';
import FooterArch from './FooterArch.jsx';
import './footer.css';

// linkFor can be supplied by the host site when its route structure differs.
export default function Footer({ linkFor = (path) => path.startsWith('#') ? path : `#${path}` }) {
  const toTop = (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return (
    <footer className="nirman-footer footer" data-tone="pine">
      <FooterArch homeHref={linkFor('/')} />
      <div className="wrap footer-grid">
        <div className="footer-about">
          <div className="footer-brand">
            <img className="footer-badge" src={EVENT.badge} alt="MES X 2027, 10th edition" width="96" height="96" loading="lazy" />
            <div>
              <p className="footer-logo">NIRMAN</p>
              <p className="footer-tag">MES X · Edition 10 · 2027</p>
            </div>
          </div>
          <p>The 10th {EVENT.long}, organised by {EVENT.by}. Three days of building, pitching and meeting the people who back new ideas.</p>
          <a className="btn btn-red" href={linkFor(EVENT.passUrl)}>Get your pass ↗</a>
        </div>
        <nav aria-label="On this page">
          <p className="footer-h">On this page</p>
          {NAV.map((l) => <a key={l.to} href={linkFor(l.to)}>{l.label}</a>)}
        </nav>
        <nav aria-label="More">
          <p className="footer-h">More</p>
          {PAGES.map((l) => <a key={l.to} href={linkFor(l.to)}>{l.label}</a>)}
        </nav>
        <div>
          <p className="footer-h">Venue</p>
          <p>{EVENT.address}</p>
          <p className="footer-h">When</p>
          <p>{EVENT.dates}</p>
          <p className="footer-h">Help</p>
          <a className="footer-mail" href={`mailto:${EVENT.mail}`}>{EVENT.mail}</a>
        </div>
      </div>

      <div className="wrap footer-orgs">
        <p className="footer-h">Organised by</p>
        <ul>
          {ORGANISERS.map((o) => (
            <li key={o.name}><img src={o.logo} alt={o.name} width={o.w} height={o.h} loading="lazy" /></li>
          ))}
        </ul>
      </div>

      <div className="wrap footer-bottom">
        <span>© 2027 {EVENT.by}</span>
        <span className="footer-motto">S·P·Q·M · Ab uno lapide</span>
        <a href="#top" onClick={toTop}>Back to top ↑</a>
      </div>
    </footer>
  );
}
