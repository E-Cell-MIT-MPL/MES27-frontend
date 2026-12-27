import { useState } from 'react';
import { api } from '../lib/api.js';
import Box from './Box.jsx';

// Step 2 of signing up with email: type the 6-digit code we sent.
export default function VerifyCode({ email, onBack }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await api('/auth/verify-otp', { method: 'POST', body: { email, otp: code } });
      window.location.hash = '#/dashboard';
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const resend = async () => {
    setError('');
    setInfo('');
    try {
      await api('/auth/resend-otp', { method: 'POST', body: { email } });
      setInfo('We sent a new code. The old one no longer works.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="auth-form" onSubmit={submit}>
      <p className="auth-help">We sent a 6-digit code to <b>{email}</b>. It works for 10 minutes. Check spam too.</p>
      {error && <p className="auth-notice is-error" role="alert">{error}</p>}
      {info && <p className="auth-notice is-info" role="status">{info}</p>}

      <Box id="code" label="6-digit code" value={code} onChange={setCode} />

      <button type="submit" className="auth-submit" disabled={busy}>
        {busy ? 'Checking…' : 'Verify email'}
      </button>
      <p className="auth-foot">
        <button type="button" className="auth-link" onClick={resend}>Send a new code</button>
        {' · '}
        <button type="button" className="auth-link" onClick={onBack}>Change email</button>
      </p>
    </form>
  );
}
