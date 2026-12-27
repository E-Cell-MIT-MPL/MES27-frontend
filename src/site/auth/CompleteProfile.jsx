import { useState } from 'react';
import { api } from '../lib/api.js';
import Box from './Box.jsx';
import './auth.css';

export default function CompleteProfile({ onDone }) {
  const [userType, setUserType] = useState('MIT');   // MIT is selected at the start
  const [regNumber, setRegNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isMIT = userType === 'MIT';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    const body = { userType, phone };
    if (isMIT) body.regNumber = regNumber;

    try {
      const updatedUser = await api('/auth/complete-profile', { method: 'POST', body });
      onDone(updatedUser);   // hand the new user to the dashboard
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="profile-form" onSubmit={submit}>
      <p className="auth-help">Fill this in to unlock your ticket. You can’t change it later.</p>
      {error && <p className="auth-notice is-error" role="alert">{error}</p>}

      <p className="profile-question" id="mit-question">Are you a MIT student?</p>
      <div className="profile-choice" role="group" aria-labelledby="mit-question">
        <button type="button" aria-pressed={isMIT} onClick={() => setUserType('MIT')}>MIT</button>
        <button type="button" aria-pressed={!isMIT} onClick={() => setUserType('NON_MIT')}>Non MIT</button>
      </div>

      {isMIT && <Box id="regNumber" label="Registration number" value={regNumber} onChange={setRegNumber} />}

      <Box id="phone" label="Phone (10 digits)" type="tel" value={phone} onChange={setPhone} />

      <button type="submit" className="auth-submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  );
}