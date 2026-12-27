import { useState } from 'react';
import { api } from '../lib/api.js';
import MesxLogo from '../brand/MesxLogo.jsx';
import LoginBackdrop from './LoginBackdrop.jsx';
import './auth.css';

// One label + one input. We use it five times instead of copying the block five times.
function Box({ id, label, value, onChange, type = 'text' }) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-control">
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} required />
      </div>
    </div>
  );
}

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();   // stop the browser from reloading the page
    setError('');
    setBusy(true);

    try {
      await api('/auth/register', { method: 'POST', body: { name, personalEmail: email, password } });
      window.location.hash = '#/dashboard';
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
            <h1 className="auth-title">Lay your <em>stone.</em></h1>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {error && <p className="auth-notice is-error" role="alert">{error}</p>}

            <Box id="name" label="Full name" value={name} onChange={setName} />
            <Box id="email" label="Email" type="email" value={email} onChange={setEmail} />
            <Box id="password" label="Password (12+ characters)" type="password" value={password} onChange={setPassword} />

            <button type="submit" className="auth-submit" disabled={busy}>
              {busy ? 'Creating account…' : 'Create account'}
            </button>
            <p className="auth-foot">Already registered? <a className="auth-link" href="#/login">Sign in</a></p>
          </form>
        </div>
      </div>
    </section>
  );
}