import { useState } from 'react';
import { api } from '../lib/api.js';
import { resetToken } from '../lib/authReturn.js';
import MesxLogo from '../brand/MesxLogo.jsx';
import LoginBackdrop from './LoginBackdrop.jsx';
import Box from './Box.jsx';
import './auth.css';

// Opens from the link in the reset email. Google users use it too, to add a password.
export default function Reset() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // 'form' = choose a password, 'done' = saved, 'no-link' = opened without the email link
  const [step, setStep] = useState(resetToken ? 'form' : 'no-link');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/auth/reset-password', { method: 'POST', body: { token: resetToken, newPassword: password } });
      setStep('done');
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
            <p className="auth-kicker">Your account</p>
            <h1 className="auth-title">{step === 'done' ? <>Password <em>saved.</em></> : <>Choose a <em>password.</em></>}</h1>
          </div>

          {step === 'form' && (
            <form className="auth-form" onSubmit={submit}>
              {error && <p className="auth-notice is-error" role="alert">{error}</p>}
              <Box id="newPassword" label="New password (12+ characters)" type="password" value={password} onChange={setPassword} />
              <button type="submit" className="auth-submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save password'}
              </button>
              <p className="auth-foot">Link expired? <a className="auth-link" href="#/login">Go to login</a> and press “Forgot password?” again.</p>
            </form>
          )}

          {step === 'done' && (
            <div className="auth-form">
              <p className="auth-help">You’ve been signed out everywhere. You can now sign in with your email and this password, or with Google.</p>
              <a className="auth-submit" href="#/login">Sign in</a>
            </div>
          )}

          {step === 'no-link' && (
            <div className="auth-form">
              <p className="auth-help">This page opens from the link in our email. To get one, press “Forgot password?” on the login page.</p>
              <a className="auth-submit" href="#/login">Go to login</a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
