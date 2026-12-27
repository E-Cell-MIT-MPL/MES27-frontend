import { useState } from 'react';
import { api } from '../lib/api.js';
import MesxLogo from '../brand/MesxLogo.jsx';
import LoginBackdrop from './LoginBackdrop.jsx';
import './auth.css';
import Box from './Box.jsx';
import VerifyCode from './VerifyCode.jsx';
import { GoogleButton } from './Login.jsx';

export default function Register({ onGoogle }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState('form');   // 'form' → 'code'

  const submit = async (e) => {
    e.preventDefault();   // stop the browser from reloading the page
    setError('');
    setBusy(true);

    try {
      const reply = await api('/auth/register', { method: 'POST', body: { name, personalEmail: email, password } });
      if (reply?.otpRequired) setStep('code');       // the backend emailed a code
      else window.location.hash = '#/dashboard';     // no code needed: already signed in
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section page-top auth" data-tone="sepia">
      <LoginBackdrop />
      <div className="wrap auth-grid">
        <div className="auth-intro">
          <MesxLogo on="dark" className="auth-logo" alt="MES X 2027" />
          <p className="auth-lede">Every great city began with a single stone.</p>
        </div>

        <div className="auth-card">
          <div className="auth-arch">
            <p className="auth-kicker">Delegate registration</p>
            <h1 className="auth-title">{step === 'form' ? <>Lay your <em>stone.</em></> : <>Check your <em>inbox.</em></>}</h1>
          </div>

          {step === 'code' && <VerifyCode email={email} onBack={() => setStep('form')} />}

          {step === 'form' && <form className="auth-form" onSubmit={submit}>
            {error && <p className="auth-notice is-error" role="alert">{error}</p>}

            <GoogleButton onClick={onGoogle} />
            <div className="auth-or" role="separator"><span>or with email</span></div>

            <Box id="name" label="Full name" value={name} onChange={setName} />
            <Box id="email" label="Personal email" type="email" value={email} onChange={setEmail} />
            <Box id="password" label="Password (12+ characters)" type="password" value={password} onChange={setPassword} />

            <button type="submit" className="auth-submit" disabled={busy}>
              {busy ? 'Creating account…' : 'Create account'}
            </button>
            <p className="auth-foot">Already registered? <a className="auth-link" href="#/login">Sign in</a></p>
          </form>}
        </div>
      </div>
    </section>
  );
}