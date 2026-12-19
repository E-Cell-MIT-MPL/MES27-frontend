import { useEffect, useState } from 'react';

/* Tiny hash router.  #/about, #/team, #/pass are pages.
   Anything else (#/summit, #/faq …) is a section of the home page. */
const PAGES = ['about', 'team', 'pass'];

function parse() {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [first] = h.split('?');
  if (PAGES.includes(first)) return { page: first, section: null };
  return { page: 'home', section: first || null };
}

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

/* After a route change: jump to the section, or to the top of a new page. */
export function useRouteScroll(route) {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (route.section) {
        const el = document.getElementById(route.section);
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      }
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    });
    return () => cancelAnimationFrame(id);
  }, [route.page, route.section]);
}
