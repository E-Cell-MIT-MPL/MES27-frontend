import { useCallback, useEffect, useState } from 'react';
import { parse, useRoute, useRouteScroll } from './lib/router.js';
import { useTones } from './lib/useTones.js';
import Nav from './components/Nav.jsx';
import Footer from '../footer/Footer.jsx';
import PassBar from './components/PassBar.jsx';
import Gateway from './gateway/Gateway.jsx';
import Intro from './intro/Intro.jsx';
import { openGate } from './lib/gate.js';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Team from './pages/Team.jsx';
import Pass from './pages/Pass.jsx';
import Login from './auth/Login.jsx';

const PAGES = { home: Home, about: About, team: Team, pass: Pass, login: Login };
const TITLES = { home: 'NIRMAN · MES 2027', about: 'About E-Cell · MES 2027', team: 'Team · MES 2027', pass: 'Get your pass · MES 2027', login: 'Sign in · MES 2027' };

const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Arrival: the MES 01 → X opening film from the team repo, then the tower-game landing page
// (src/site/intro). Set SHOW_GATEWAY to true to use nirman-unified's click-to-enter forum instead.
const SHOW_GATEWAY = false;
// someone who lands on the sign-in page came to sign in: no film first
const skipIntro = reduced || (typeof window !== 'undefined' && parse().page === 'login');
if (skipIntro) openGate();

export default function App() {
  // the intro plays once per visit, over whichever page you landed on
  const [gate, setGate] = useState(!skipIntro);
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
      {/* the phone pass bar would sit over the sign-in form */}
      {route.page !== 'login' && <PassBar />}
      {gate && (SHOW_GATEWAY
        ? <Gateway onOpen={onOpen} onDone={onDone} />
        : <Intro onOpen={onOpen} onDone={onDone} />)}
    </>
  );
}
