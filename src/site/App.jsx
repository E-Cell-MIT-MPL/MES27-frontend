import { useCallback, useEffect, useState } from 'react';
import { useRoute, useRouteScroll } from './lib/router.js';
import { useTones } from './lib/useTones.js';
import Nav from './components/Nav.jsx';
import Footer from '../footer/Footer.jsx';
import PassBar from './components/PassBar.jsx';
import Gateway from './gateway/Gateway.jsx';
import { openGate } from './lib/gate.js';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Team from './pages/Team.jsx';
import Pass from './pages/Pass.jsx';

const PAGES = { home: Home, about: About, team: Team, pass: Pass };
const TITLES = { home: 'NIRMAN · MES 2027', about: 'About E-Cell · MES 2027', team: 'Team · MES 2027', pass: 'Get your pass · MES 2027' };

const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// The MES 01 → X opening film (src/components/mes/opening) is the site's intro, so the forum
// gateway from nirman-unified is off. Set this to true to bring the click-to-enter forum back.
const SHOW_GATEWAY = false;
if (reduced || !SHOW_GATEWAY) openGate();

export default function App() {
  // the forum gateway plays once per visit, over whichever page you landed on
  const [gate, setGate] = useState(SHOW_GATEWAY && !reduced);
  const onOpen = useCallback(() => openGate(), []);
  const onDone = useCallback(() => setGate(false), []);
  useEffect(() => {
    document.documentElement.classList.toggle('is-gated', gate);
  }, [gate]);

  const route = useRoute();
  useRouteScroll(route);
  useTones(route.page);
  useEffect(() => { document.title = TITLES[route.page]; }, [route.page]);
  const Page = PAGES[route.page] || Home;

  return (
    <>
      <Nav route={route} />
      <main key={route.page} className={`page page-${route.page}`}>
        <Page />
      </main>
      <Footer />
      <PassBar />
      {gate && <Gateway onOpen={onOpen} onDone={onDone} />}
    </>
  );
}
