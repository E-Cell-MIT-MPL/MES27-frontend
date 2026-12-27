
import { useCallback, useEffect, useState } from 'react';
import { parse, useRoute, useRouteScroll } from './lib/router.js';
import { useTones } from './lib/useTones.js';
import { api, API_BASE_URL } from './lib/api.js';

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
import Register from './auth/Register.jsx';  
import Dashboard from './pages/Dashboard.jsx';

const PAGES = {
  home: Home,
  about: About,
  team: Team,
  pass: Pass,
  login: Login,
  register: Register, 
  dashboard: Dashboard,
};

const TITLES = {
  home: 'NIRMAN · MES 2027',
  about: 'About E-Cell · MES 2027',
  team: 'Team · MES 2027',
  pass: 'Get your pass · MES 2027',
  login: 'Sign in · MES 2027',
  register: 'Create your account · MES 2027', 
  dashboard: 'Participant portal · MES 2027',
};

const reduced =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const SHOW_GATEWAY = false;

const initialPage =
  typeof window !== 'undefined' ? parse().page : 'home';

const skipIntro =
  reduced || initialPage === 'login' || initialPage === 'dashboard';

if (skipIntro) openGate();

export default function App() {
  const [gate, setGate] = useState(!skipIntro);

  const onOpen = useCallback(() => openGate(), []);
  const onDone = useCallback(() => setGate(false), []);

  useEffect(() => {
    document.documentElement.classList.toggle('is-gated', gate);
  }, [gate]);

  const route = useRoute();

  useRouteScroll(route);
  useTones(route.page);

  useEffect(() => {
    document.title = TITLES[route.page] || TITLES.home;
  }, [route.page]);

  const handleSignIn = useCallback(async ({ email, password }) => {
    await api('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    window.location.hash = '#/dashboard';
  }, []);

  const handleGoogle = useCallback(() => {
    window.location.assign(`${API_BASE_URL}/auth/google`);
  }, []);

  const handleForgotPassword = useCallback(async ({ email }) => {
    await api('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  }, []);

  const Page = PAGES[route.page] || Home;

  return (
    <>
      <Nav route={route} />

      <main key={route.page} className={`page page-${route.page}`}>
        {route.page === 'login' ? (
          <Login
            onSignIn={handleSignIn}
            onGoogle={handleGoogle}
            onForgotPassword={handleForgotPassword}
          />
        ) : (
          <Page />
        )}
      </main>

      <Footer />

      {route.page !== 'login' && <PassBar />}

      {gate && (
        SHOW_GATEWAY ? (
          <Gateway onOpen={onOpen} onDone={onDone} />
        ) : (
          <Intro onOpen={onOpen} onDone={onDone} />
        )
      )}
    </>
  );
}
