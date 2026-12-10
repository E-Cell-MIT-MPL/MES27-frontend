import { useEffect, useState } from "react";
import { apiUrl, callMesApi } from "./lib/api.js";
import { supabase } from "./lib/supabase.js";

const initialProfile = { name: "", phone: "", userType: "MIT", regNumber: "" };
const authPaths = { signin: "/login", signup: "/register", reset: "/reset-password" };

function modeFromPath() {
  const pathname = window.location.pathname.replace(/\/$/, "");
  if (!pathname) return "home";
  if (pathname === authPaths.signup) return "signup";
  if (pathname === authPaths.reset) return "reset";
  return "signin";
}

export default function App() {
  const [mode, setMode] = useState(modeFromPath);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSetup, setPasswordSetup] = useState("offer");
  const [session, setSession] = useState(null);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [profile, setProfile] = useState(initialProfile);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function syncMode() {
      setMode(modeFromPath());
      setNotice("");
    }

    window.addEventListener("popstate", syncMode);
    return () => window.removeEventListener("popstate", syncMode);
  }, []);

  function navigateToMode(nextMode) {
    window.history.pushState(null, "", authPaths[nextMode]);
    setMode(nextMode);
    setNotice("");
  }

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setNotice(error.message);
      setSession(data.session);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
      if (event === "SIGNED_OUT") {
        setRecoveryMode(false);
        setPasswordSetup("offer");
        setNewPassword("");
        setConfirmPassword("");
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function run(action) {
    setBusy(true);
    setNotice("");
    try {
      await action();
    } catch (error) {
      setNotice(error.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function runAuth(action) {
    if (!supabase) {
      setNotice("Sign-in is being prepared. Please try again shortly.");
      return;
    }
    run(action);
  }

  function returnUrl(path) {
    return new URL(path, window.location.origin).href;
  }

  function handleGoogle() {
    runAuth(async () => {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: returnUrl(mode === "signup" ? authPaths.signup : authPaths.signin) },
      });
      if (error) throw error;
    });
  }

  function handleEmailSubmit(event) {
    event.preventDefault();
    runAuth(async () => {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: returnUrl(authPaths.signup) },
        });
        if (error) throw error;
        setNotice("If you’re new to MES, check your inbox for a confirmation link. If you already have an account, go back to sign in with your password or continue with Google.");
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: returnUrl(authPaths.reset),
        });
        if (error) throw error;
        setNotice("If this address has an account, a password reset link is on its way.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        setNotice("Signed in successfully.");
      }
    });
  }

  function handleNewPassword(event) {
    event.preventDefault();
    if (!recoveryMode && newPassword !== confirmPassword) {
      setNotice("The passwords don’t match.");
      return;
    }

    runAuth(async () => {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (!recoveryMode && error?.code === "reauthentication_needed") {
        throw new Error("Sign out, sign in with Google again, then set your email password.");
      }
      if (error) throw error;
      setNewPassword("");
      setRecoveryMode(false);
      setConfirmPassword("");
      if (!recoveryMode) setPasswordSetup("later");
      setNotice(recoveryMode
        ? "Password updated. Your session is ready."
        : "Password saved. You can now sign in with your email and password.");
    });
  }

  function deferPasswordSetup() {
    setPasswordSetup("later");
    setNewPassword("");
    setConfirmPassword("");
    setNotice("");
  }

  function handleProfileSubmit(event) {
    event.preventDefault();
    run(async () => {
      await callMesApi("/auth/profile", session.access_token, {
        method: "POST",
        body: JSON.stringify({
          name: profile.name.trim(),
          phone: profile.phone.trim(),
          userType: profile.userType,
          ...(profile.userType === "MIT" ? { regNumber: profile.regNumber.trim() } : {}),
        }),
      });
      setNotice("Your profile was saved.");
    });
  }

  function handleCheckProfile() {
    run(async () => {
      await callMesApi("/auth/me", session.access_token);
      setNotice("Your profile was loaded.");
    });
  }

  function handleSignOut() {
    run(async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setNotice("Signed out.");
    });
  }

  const canSetEmailPassword = session?.user.email && session.user.identities?.some(
    (identity) => identity.provider === "google",
  );

  const header = (
    <header className="topbar">
      <div className="brand-mark" aria-hidden="true">M</div>
      <div className="brand-copy"><strong>MES 2027</strong><span>Manipal Entrepreneurship Summit</span></div>
    </header>
  );

  if (mode === "home" && !recoveryMode) {
    return (
      <div className="app-shell">
        {header}
        <main className="home-page intro-panel">
          <h1>Manipal Entrepreneurship <em>Summit 2027</em></h1>
          <div className="home-actions">
            <a className="primary-button" href={authPaths.signup}>Register</a>
            <a className="secondary-button" href={authPaths.signin}>Log in</a>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {header}
      <main className="main-grid">
        <section className="intro-panel">
          <p className="eyebrow">MANIPAL ENTREPRENEURSHIP SUMMIT</p>
          <h1>Your MES journey<br /><em>starts here.</em></h1>
          <p className="intro-copy">
            Sign in or create an account to get started.
          </p>
        </section>

        <section className="work-panel">
          {notice && <div className="notice" role="status">{notice}</div>}

          {recoveryMode ? (
            <div className="card">
              <p className="card-kicker">ACCOUNT RECOVERY</p>
              <h2>Choose a new password</h2>
              <form onSubmit={handleNewPassword}>
                <label htmlFor="new-password">New password</label>
                <input id="new-password" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                <button className="primary-button" disabled={busy}>Update password</button>
              </form>
            </div>
          ) : session ? (
            <div className="card signed-in-card">
              <p className="card-kicker">WELCOME BACK</p>
              <h2>You’re signed in.</h2>
              <p className="muted">Signed in as {session.user.email || "your account"}.</p>
              <div className="action-row">
                {apiUrl && <button className="primary-button" onClick={handleCheckProfile} disabled={busy}>Check profile</button>}
                <button className="secondary-button" onClick={handleSignOut} disabled={busy}>Sign out</button>
                {canSetEmailPassword && passwordSetup === "later" && (
                  <button className="secondary-button" type="button" onClick={() => setPasswordSetup("editing")} disabled={busy}>Email password</button>
                )}
              </div>
              {canSetEmailPassword && passwordSetup !== "later" && (
                <>
                  <div className="divider" />
                  <h3>Email password</h3>
                  <p className="muted">Set a password if you’d like to sign in with your email as well as Google.</p>
                  {passwordSetup === "editing" && (
                    <form id="email-password-form" onSubmit={handleNewPassword}>
                      <label htmlFor="setup-password">New password</label>
                      <input id="setup-password" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                      <label htmlFor="confirm-password">Confirm password</label>
                      <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                    </form>
                  )}
                  <div className="action-row">
                    {passwordSetup === "editing" ? (
                      <button className="primary-button" type="submit" form="email-password-form" disabled={busy}>Save password</button>
                    ) : (
                      <button className="primary-button" type="button" onClick={() => setPasswordSetup("editing")} disabled={busy}>Set a password</button>
                    )}
                    <button className="secondary-button" type="button" onClick={deferPasswordSetup} disabled={busy}>Set up later</button>
                  </div>
                </>
              )}
              {apiUrl && <><div className="divider" />
              <h3>Complete your profile</h3>
              <p className="muted small">Add a few details to continue.</p>
              <form onSubmit={handleProfileSubmit} className="profile-form">
                <label htmlFor="profile-name">Name</label>
                <input id="profile-name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
                <label htmlFor="profile-phone">Phone</label>
                <input id="profile-phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} required />
                <label htmlFor="profile-type">Category</label>
                <select id="profile-type" value={profile.userType} onChange={(e) => setProfile({ ...profile, userType: e.target.value })}>
                  <option value="MIT">MIT / MAHE</option>
                  <option value="NON_MIT">Non-MAHE</option>
                </select>
                {profile.userType === "MIT" && <><label htmlFor="profile-reg">Registration number</label><input id="profile-reg" value={profile.regNumber} onChange={(e) => setProfile({ ...profile, regNumber: e.target.value })} required /></>}
                <button className="secondary-button" disabled={busy}>Save profile</button>
              </form>
              </>}
            </div>
          ) : (
            <div className="card">
              <p className="card-kicker">WELCOME TO MES</p>
              <h2>{mode === "signup" ? "Create your account" : mode === "reset" ? "Reset your password" : "Sign in"}</h2>
              <p className="muted">{mode === "signup" ? "Use your email, or continue with Google." : mode === "reset" ? "We’ll email a recovery link if an account exists." : "Choose the sign-in method that works for you."}</p>
              {mode !== "reset" && <><button className="google-button" type="button" onClick={handleGoogle} disabled={busy}><span className="google-g" aria-hidden="true">G</span> Continue with Google</button><div className="or-row"><span>or use email</span></div></>}
              <form onSubmit={handleEmailSubmit}>
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                {mode !== "reset" && <><label htmlFor="password">Password</label><input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 8 : undefined} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required /></>}
                <button className="primary-button" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in with email"}</button>
              </form>
              <div className="form-links">
                {mode !== "signin" && <button type="button" onClick={() => navigateToMode("signin")}>Back to sign in</button>}
                {mode !== "signup" && <button type="button" onClick={() => navigateToMode("signup")}>Create account</button>}
                {mode !== "reset" && <button type="button" onClick={() => navigateToMode("reset")}>Forgot password?</button>}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
