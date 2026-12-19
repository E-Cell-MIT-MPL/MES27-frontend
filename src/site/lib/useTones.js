import { useEffect } from 'react';

/* Section colours. Every section declares a tone (data-tone) and paints itself with it
   (see styles/tones.css), so text always sits on its own section's colours and is never
   caught half-way between two palettes. The change from one section to the next happens
   in a mosaic seam between them. All tones are the five NIRMAN colours or blends of them. */
export const TONES = {
  linen: { bg: '#F5F0E1', ink: '#2D0000', accent: '#963232', soft: '#E9DFC6' },
  parch: { bg: '#E9DFC6', ink: '#2D0000', accent: '#963232', soft: '#DCD0B0' },
  olive: { bg: '#B4B387', ink: '#1E230F', accent: '#963232', soft: '#A3A374' },
  red: { bg: '#963232', ink: '#F5F0E1', accent: '#F2D6A2', soft: '#A94444' },
  sepia: { bg: '#2D0000', ink: '#F5F0E1', accent: '#E0B36A', soft: '#431212' },
  pine: { bg: '#1E230F', ink: '#F5F0E1', accent: '#D9B26E', soft: '#2C331A' },
  // umber: sepia warmed with camo, a bridge between the dark reds and the pine footer
  umber: { bg: '#513624', ink: '#F5F0E1', accent: '#E0B36A', soft: '#634632' },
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
