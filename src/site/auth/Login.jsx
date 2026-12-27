import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import MesxLogo from '../brand/MesxLogo.jsx';
import MosaicSeam from '../mosaic/MosaicSeam.jsx';
import { EVENT } from '../data/content.js';
import LoginBackdrop from './LoginBackdrop.jsx';
import { checkEmail, checkLoginPassword, normaliseEmail } from './validation.js';
import './auth.css';

const REGISTER_ROUTE = '#/register';

/*
 * Sign in to MES 2027: email + password, or Google. "Forgot password" opens in the same card.
 *
 * FRONTEND ONLY. The page validates its fields and shows its loading and error states,
 * and sends nothing anywhere. Whoever wires it up later passes these optional props;
 * nothing inside the page needs to change:
 *   onSignIn({ email, password })   email already trimmed and lowercased
 *   onGoogle()
 *   onForgotPassword({ email })
 * Each may return a promise. While it is pending the form shows its busy state;
 * if it throws, the error's message is shown in the card.
 */
export default function Login({ onSignIn, onGoogle, onForgotPassword, googleError }) {
  const [view, setView] = useState('signin'); // signin → forgot → sent
  const [email, setEmail] = useState('');
  const heading = useRef(null);
  const first = useRef(true);

  // move focus to the new heading when the card changes, so screen readers follow along
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
  }, [view]);

  return (
    <>
      <section className="section page-top auth" data-tone="sepia" aria-labelledby="auth-title">
        <LoginBackdrop />
        <div className="wrap auth-grid">
          <Intro />
          <div className="auth-card" data-view={view}>
            <div className="auth-arch">
              <span className="auth-keystone" aria-hidden="true" />
              <p className="auth-kicker">{view === 'signin' ? 'Delegate sign-in' : 'Account recovery'}</p>
              <h1 id="auth-title" className="auth-title" ref={heading} tabIndex={-1}>
                {view === 'signin' && <>Welcome <em>back.</em></>}
                {view === 'forgot' && <>Reset your <em>password.</em></>}
                {view === 'sent' && <>Check your <em>inbox.</em></>}
              </h1>
              <div className="meander auth-meander" aria-hidden="true" />
            </div>

            {view === 'signin' && (
              <SignInForm email={email} setEmail={setEmail} onForgot={() => setView('forgot')} onSignIn={onSignIn} onGoogle={onGoogle} googleError={googleError} />
            )}
            {view === 'forgot' && (
              <ForgotForm email={email} setEmail={setEmail} onBack={() => setView('signin')} onSent={() => setView('sent')} onForgotPassword={onForgotPassword} />
            )}
            {view === 'sent' && <Sent onBack={() => setView('signin')} />}
          </div>
        </div>
      </section>
      <MosaicSeam from="sepia" to="pine" seed={27} />
    </>
  );
}

/* ---------- the welcome beside the card ---------- */
function Intro() {
  return (
    <div className="auth-intro">
      <MesxLogo on="dark" className="auth-logo" alt="MES X 2027" />
      <p className="auth-eyebrow">{EVENT.long} 2027 · Edition {EVENT.edition}</p>
      <p className="auth-lede">Every great city began with a single stone.</p>
      <p className="auth-sub">Sign in to pick up where you left off at the 10th Manipal Entrepreneurship Summit.</p>
      <ul className="auth-perks">
        <li><b>I</b><span>Your delegate pass and QR ticket</span></li>
        <li><b>II</b><span>Your MES profile, in one place</span></li>
        <li><b>III</b><span>A quick check-in at the gate</span></li>
      </ul>
    </div>
  );
}

/* ---------- sign in ---------- */
function SignInForm({ email, setEmail, onForgot, onSignIn, onGoogle, googleError }) {
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(''); // '' | 'password' | 'google'
  const [notice, setNotice] = useState(googleError ? { kind: 'error', text: googleError } : null); // { kind: 'error', text }
  const emailRef = useRef(null);
  const passRef = useRef(null);

  const check = { email: checkEmail, password: checkLoginPassword };
  const revalidate = (key, value) => { if (errors[key]) setErrors((e) => ({ ...e, [key]: check[key](value) })); };
  const blur = (key, value) => { if (value) setErrors((e) => ({ ...e, [key]: check[key](value) })); };

  const report = (err) => setNotice({ kind: 'error', text: err?.message || 'Something went wrong. Try again.' });

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = { email: checkEmail(email), password: checkLoginPassword(password) };
    setErrors(next);
    if (next.email) { emailRef.current?.focus(); return; }
    if (next.password) { passRef.current?.focus(); return; }
    setNotice(null);
    setBusy('password');
    try {
      await onSignIn?.({ email: normaliseEmail(email), password });
    } catch (err) {
      report(err);
    } finally {
      setBusy('');
    }
  };

  const google = async () => {
    if (busy) return;
    setNotice(null);
    setBusy('google');
    try {
      await onGoogle?.();
    } catch (err) {
      report(err);
    } finally {
      setBusy('');
    }
  };

  return (
    <form className="auth-form" onSubmit={submit} noValidate aria-busy={!!busy}>
      <Notice notice={notice} />

      <GoogleButton onClick={google} busy={busy === 'google'} disabled={!!busy} />

      <div className="auth-or" role="separator"><span>or with email</span></div>

      <Field
        ref={emailRef}
        label="Email"
        type="email"
        name="email"
        value={email}
        error={errors.email}
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="name@example.com"
        disabled={!!busy}
        onChange={(v) => { setEmail(v); revalidate('email', v); }}
        onBlur={(v) => blur('email', v)}
      />

      <PasswordField
        ref={passRef}
        value={password}
        error={errors.password}
        disabled={!!busy}
        aside={<button type="button" className="auth-link" onClick={onForgot}>Forgot password?</button>}
        onChange={(v) => { setPassword(v); revalidate('password', v); }}
        onBlur={(v) => blur('password', v)}
      />

      <SubmitButton busy={busy === 'password'} disabled={!!busy} busyLabel="Signing in">Sign in</SubmitButton>

      <p className="auth-foot">
        New to MES 2027? <a className="auth-link" href={REGISTER_ROUTE}>Create an account</a>
      </p>
    </form>
  );
}

/* ---------- forgot password ---------- */
function ForgotForm({ email, setEmail, onBack, onSent, onForgotPassword }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const ref = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const err = checkEmail(email);
    setError(err);
    if (err) { ref.current?.focus(); return; }
    setNotice(null);
    setBusy(true);
    try {
      await onForgotPassword?.({ email: normaliseEmail(email) });
      onSent();
    } catch (x) {
      setNotice({ kind: 'error', text: x?.message || 'Something went wrong. Try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={submit} noValidate aria-busy={busy}>
      <p className="auth-help">Enter the email you registered with and we’ll send you a link to choose a new password.</p>
      <Notice notice={notice} />
      <Field
        ref={ref}
        label="Email"
        type="email"
        name="email"
        value={email}
        error={error}
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="name@example.com"
        disabled={busy}
        onChange={(v) => { setEmail(v); if (error) setError(checkEmail(v)); }}
        onBlur={(v) => { if (v) setError(checkEmail(v)); }}
      />
      <SubmitButton busy={busy} disabled={busy} busyLabel="Sending">Send reset link</SubmitButton>
      <p className="auth-foot"><button type="button" className="auth-link" onClick={onBack}>← Back to sign in</button></p>
    </form>
  );
}

/* the backend never says whether the account exists, so neither does this */
function Sent({ onBack }) {
  return (
    <div className="auth-form auth-sent">
      <p className="auth-help">If an account exists for that email, a link is on its way. Signed up with Google? Use it to add a password. It can take a few minutes, so check your spam folder too.</p>
      <p className="auth-help">After you reset your password you’ll be signed out everywhere and asked to sign in again.</p>
      <button type="button" className="auth-submit" onClick={onBack}>Back to sign in</button>
    </div>
  );
}

/* ---------- pieces ---------- */
function Notice({ notice }) {
  // the live region is always mounted, so a message that appears is announced
  return (
    <div className="auth-notice-slot" role={notice?.kind === 'error' ? 'alert' : 'status'} aria-live="polite">
      {notice && (
        <p className={`auth-notice is-${notice.kind}`}>
          <span className="auth-notice-mark" aria-hidden="true">{notice.kind === 'error' ? '!' : 'i'}</span>
          {notice.text}
        </p>
      )}
    </div>
  );
}

const Field = forwardRef(function Field({ label, error, aside, onChange, onBlur, children, ...input }, ref) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className={`auth-field ${error ? 'has-error' : ''}`}>
      <div className="auth-label-row">
        <label htmlFor={id}>{label}</label>
        {aside}
      </div>
      <div className="auth-control">
        <input
          id={id}
          ref={ref}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errId : undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onBlur?.(e.target.value)}
          {...input}
        />
        {children}
      </div>
      {error && <p className="auth-error" id={errId}>{error}</p>}
    </div>
  );
});

const PasswordField = forwardRef(function PasswordField({ value, error, disabled, aside, onChange, onBlur }, ref) {
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const capsCheck = (e) => setCaps(!!e.getModifierState?.('CapsLock'));
  return (
    <>
      <Field
        ref={ref}
        label="Password"
        type={shown ? 'text' : 'password'}
        name="password"
        value={value}
        error={error}
        aside={aside}
        autoComplete="current-password"
        autoCapitalize="none"
        spellCheck={false}
        disabled={disabled}
        onChange={onChange}
        onBlur={(v) => { setCaps(false); onBlur(v); }}
        onKeyUp={capsCheck}
        onKeyDown={capsCheck}
      >
        <button
          type="button"
          className="auth-reveal"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
          disabled={disabled}
        >
          <EyeIcon off={shown} />
        </button>
      </Field>
      {caps && <p className="auth-caps" role="status">Caps Lock is on.</p>}
    </>
  );
});

function SubmitButton({ busy, disabled, busyLabel, children }) {
  return (
    <button type="submit" className={`auth-submit ${busy ? 'is-busy' : ''}`} disabled={disabled}>
      {busy ? <><span className="auth-spinner" aria-hidden="true" />{busyLabel}…</> : <>{children} <span aria-hidden="true">→</span></>}
    </button>
  );
}

export function GoogleButton({ onClick, busy, disabled }) {
  return (
    <button type="button" className={`auth-google ${busy ? 'is-busy' : ''}`} onClick={onClick} disabled={disabled}>
      {busy ? <span className="auth-spinner is-dark" aria-hidden="true" /> : <GoogleIcon />}
      {busy ? 'Opening Google…' : 'Continue with Google'}
    </button>
  );
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const EyeIcon = ({ off }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);
