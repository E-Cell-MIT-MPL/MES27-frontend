
import { useEffect, useState } from 'react';

/* Tiny hash router. Pages: #/about, #/team, #/pass,
   #/login, #/dashboard.
   Anything else is a section of the home page. */

const PAGES = ['about', 'team', 'pass', 'login', 'register', 'reset', 'dashboard'];

export function parse() {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [first] = h.split('?');

  if (PAGES.includes(first)) {
    return { page: first, section: null };
  }

  return { page: 'home', section: first || null };
}

export function useRoute() {
  const [route, setRoute] = useState(parse);

  useEffect(() => {
    const on = () => setRoute(parse());

    const again = (e) => {
      const a = e.target.closest?.('a[href^="#/"]');

      if (!a || a.getAttribute('href') !== window.location.hash) return;

      const { page, section } = parse();
      const el = page === 'home' && section && document.getElementById(section);

      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    window.addEventListener('hashchange', on);
    document.addEventListener('click', again);

    return () => {
      window.removeEventListener('hashchange', on);
      document.removeEventListener('click', again);
    };
  }, []);

  return route;
}

export function useRouteScroll(route) {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (route.section) {
        const el = document.getElementById(route.section);

        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }

      window.scrollTo({
        top: 0,
        behavior: 'instant' in window ? 'instant' : 'auto',
      });
    });

    return () => cancelAnimationFrame(id);
  }, [route.page, route.section]);
}
