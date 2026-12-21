import { useEffect } from 'react';

/* Section colours. Every section declares a tone (data-tone) and paints itself with it
   (see styles/tones.css), so text always sits on its own section's colours and is never
   caught half-way between two palettes. The change from one section to the next happens
   in a mosaic seam between them. All tones are the five NIRMAN colours or blends of them. */
export const TONES = {
  // Home page colour flow (see styles/flow.css for the reasoning). Shades of the five official colours.
  sepia: { bg: '#4A1414', ink: '#F5F0E1', accent: '#D6C28E', soft: '#5C1F1F' },    // landing, games
  linen: { bg: '#EFE9D8', ink: '#2D0000', accent: '#963232', soft: '#E6DECA' },    // speakers, sponsors
  sage: { bg: '#B5B496', ink: '#1E230F', accent: '#6E2424', soft: '#C4C3A8' },     // agenda + events
  grove: { bg: '#2C3318', ink: '#F5F0E1', accent: '#D6C28E', soft: '#3A4222' },    // pillars
  sanguine: { bg: '#963232', ink: '#F5F0E1', accent: '#D6C28E', soft: '#A33B3B' }, // passes
  parch: { bg: '#E6DECA', ink: '#2D0000', accent: '#963232', soft: '#DDD3BB' },    // gallery
  camo: { bg: '#63633F', ink: '#F5F0E1', accent: '#D6C28E', soft: '#707049' },     // faq
  pine: { bg: '#1E230F', ink: '#F5F0E1', accent: '#D6C28E', soft: '#2C3318' },     // footer
  // used on the About / Team / Pass pages
  red: { bg: '#6E2424', ink: '#F5F0E1', accent: '#D6C28E', soft: '#7E2B2B' },
  olive: { bg: '#C9C8AB', ink: '#1E230F', accent: '#963232', soft: '#BDBC9C' },
  wine: { bg: '#5C1F1F', ink: '#F5F0E1', accent: '#D6C28E', soft: '#6A2626' },
  moss: { bg: '#535337', ink: '#F5F0E1', accent: '#D6C28E', soft: '#606040' },
  sand: { bg: '#EAE3D0', ink: '#2D0000', accent: '#963232', soft: '#E0D7C0' },
  umber: { bg: '#4A1414', ink: '#F5F0E1', accent: '#D6C28E', soft: '#5C1F1F' },
};

const rgba = (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',')},${a})`;

/* The nav bar takes the colours of whichever section is under it (with a short CSS fade). */
export function useTones(routeKey) {
  useEffect(() => {
    let raf = 0;
    let last = '';
    const frame = () => {
      raf = 0;
      const nav = document.querySelector('.nav');
      if (!nav) return;
      const y = nav.offsetHeight + 1;
      let name = '';
      for (const el of document.querySelectorAll('[data-tone]')) {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) { name = el.dataset.tone; break; }
      }
      // over the hero or a seam: keep whatever the bar already shows
      if (!name || name === last) return;
      last = name;
      const t = TONES[name] || TONES.linen;
      const s = nav.style;
      s.setProperty('--bg', t.bg);
      s.setProperty('--ink', t.ink);
      s.setProperty('--ink-2', rgba(t.ink, 0.75));
      s.setProperty('--line', rgba(t.ink, 0.16));
      s.setProperty('--accent', t.accent);
      s.setProperty('--soft', t.soft);
      nav.dataset.dark = t.ink === '#F5F0E1' ? 'true' : 'false';
      nav.dataset.on = name; // lets the nav restyle its pass button over the sanguine section
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg);
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
    last = '';
    req();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', req);
      window.removeEventListener('resize', req);
    };
  }, [routeKey]);
}
