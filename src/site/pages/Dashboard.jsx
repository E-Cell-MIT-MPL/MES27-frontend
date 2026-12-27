
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import CompleteProfile from '../auth/CompleteProfile.jsx';
import './Dashboard.css';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;

    api('/auth/me')
      .then((u) => {
        if (!live) return;

        setUser(u);

        return api('/tickets/me')
          .then(setTicket)
          .catch((e) => {
            if (e.status !== 404 && live) {
              setError(e.message);
            }
          });
      })
      .catch((e) => {
        if (!live) return;

        if (e.status === 401) {
          window.location.hash = '#/login';
        } else {
          setError(e.message);
        }
      })
      .finally(() => {
        if (live) setLoading(false);
      });

    return () => {
      live = false;
    };
  }, []);

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
      window.location.hash = '#/login';
    } catch (e) {
      // 401 = the session already ended, so they are signed out anyway
      if (e.status === 401) window.location.hash = '#/login';
      else setError(e.message);
    }
  };

  if (loading) {
    return (
      <section className="section page-top auth-page" data-tone="linen">
        <div className="wrap">
          <p>Opening your pass…</p>
        </div>
      </section>
    );
  }

  // the account could not be loaded (server down): show only the error
  if (!user) {
    return (
      <section className="section page-top auth-page" data-tone="linen">
        <div className="wrap dashboard-wrap">
          <p className="auth-error" role="alert">
            {error || 'Please sign in again.'}
          </p>
          <button className="btn btn-paper dash-retry" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="section page-top auth-page" data-tone="linen">
      <div className="wrap dashboard-wrap">

        <div className="dashboard-top">
          <div className="dash-welcome">
            <span className="dash-kicker">
              ✳ &nbsp; MES X
            </span>

            <h1>
              Welcome to<br />
              <em>NIRMAN</em>
              <sup>’27</sup>
            </h1>

            <p>
              Your summit journey starts here, {user?.name?.split(' ')[0]}.
            </p>
          </div>

          <div className="dash-top-actions">
            <span className="dash-user-mark">
              {user?.name?.slice(0, 1)?.toUpperCase()}
            </span>

            <button className="btn btn-paper" onClick={logout}>
              Sign out ↗
            </button>
          </div>

          <span className="dash-mosaic-x" aria-hidden="true">
            {Array.from({ length: 169 }, (_, i) => {
              const row = Math.floor(i / 13);
              const col = i % 13;
              const onX =
                Math.abs(row - col) <= 1 ||
                Math.abs(row - (12 - col)) <= 1;

              return (
                <i
                  key={i}
                  className={onX ? 'is-tile' : ''}
                />
              );
            })}
          </span>

          <span className="dash-orbit orbit-one">
            MES · X · MANIPAL
          </span>
        </div>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <div className="dashboard-grid">

          <article className="card dash-card profile-card">
            <div className="dash-card-top">
              <span className="dash-kicker">01 / YOUR DETAILS</span>
              <span className="dash-symbol">⌖</span>
            </div>

            <h2>{user?.profileCompleted ? 'The delegate' : 'Complete your profile'}</h2>

            {user && !user.profileCompleted && <CompleteProfile onDone={setUser} />}

            {user?.profileCompleted && <dl>
              <div>
                <dt>Name</dt>
                <dd>{user?.name}</dd>
              </div>

              <div>
                <dt>Personal email</dt>
                <dd>{user?.personalEmail}</dd>
              </div>

              <div>
                <dt>Community</dt>
                <dd>
                  {user?.userType === 'MIT' ? 'MIT Manipal' : 'Non MIT'}
                </dd>
              </div>

              {user?.phone && (
                <div>
                  <dt>Phone</dt>
                  <dd>{user.phone}</dd>
                </div>
              )}

              {user?.regNumber && (
                <div>
                  <dt>Reg. number</dt>
                  <dd>{user.regNumber}</dd>
                </div>
              )}
            </dl>}

            <span className={`status-chip ${user?.profileCompleted ? 'is-good' : ''}`}>
              {user?.profileCompleted
                ? '✦ Profile complete'
                : 'Profile incomplete'}
            </span>

            <span className="profile-watermark">X</span>
          </article>

          <article className="card dash-card ticket-card">
            <div className="ticket-topline">
              <span>
                MES 2027 <b>·</b> DELEGATE ADMIT
              </span>
              <span>MANIPAL / INDIA</span>
            </div>

            <div className="ticket-main">
              <div className="ticket-copy">
                <span className="dash-kicker">02 / YOUR ENTRY</span>

                <h2>
                  {ticket ? (
                    <>
                      Your pass<br />
                      <em>awaits.</em>
                    </>
                  ) : (
                    <>
                      One summit.<br />
                      <em>Many beginnings.</em>
                    </>
                  )}
                </h2>

                <div className="ticket-number">
                  {ticket ? ticket.ticketNumber : 'NIRMAN · MES X'}
                </div>

                <p className="ticket-note">
                  {ticket
                    ? 'Keep this pass ready for event entry. Your QR is securely issued by MES.'
                    : 'Your ticket will appear here once it has been issued to your account.'}
                </p>

                {ticket && (
                  <span className={`status-chip ${ticket.isCheckedIn ? 'is-good' : ''}`}>
                    {ticket.isCheckedIn
                      ? '✓ Checked in'
                      : '● Ready for entry'}
                  </span>
                )}

               {!ticket && user?.profileCompleted && (
                  <a href="#/pass" className="btn btn-red">Get your ticket ↗</a>
                )}
               {!ticket && !user?.profileCompleted && (
                 <button type="button" className="btn btn-red" disabled>Complete your profile first</button>
                )}
              </div>

              {ticket?.qrImage ? (
                <div className="ticket-qr-wrap">
                  <img
                    className="ticket-qr"
                    src={
                      ticket.qrImage.startsWith('data:')
                        ? ticket.qrImage
                        : `data:image/png;base64,${ticket.qrImage}`
                    }
                    alt="Your MES ticket QR code"
                  />
                  <small>SCAN AT THE GATE</small>
                </div>
              ) : (
                <div className="ticket-art" aria-hidden="true">
                  <span className="ticket-art-ring">X</span>
                  <span className="ticket-art-word">NIRMAN</span>
                  <span className="ticket-art-sub">
                    10TH EDITION · 2027
                  </span>
                  <i>✳</i>
                </div>
              )}
            </div>

            <div className="ticket-perf">
              <span>✳</span>
              <span>BUILD SOMETHING THAT MATTERS</span>
              <span>✳</span>
            </div>
          </article>

        </div>

        <p className="dash-foot">
          <span>NIRMAN / MES X</span>
          <span>10 YEARS OF IDEAS IN MOTION</span>
          <span>MANIPAL · 2027</span>
        </p>

      </div>
    </section>
  );
}
