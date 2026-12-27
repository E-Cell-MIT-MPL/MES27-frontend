/*
 * After Google, or from a link in our email, people come back with a note in the address:
 *   /?auth=success       it worked
 *   /?authError=...      it did not
 *   /?resetToken=...     they opened the "new password" link
 * This file runs once, before the page is drawn. It reads the note, removes it from
 * the address bar, and opens the right page.
 */
const MESSAGES = {
  google_cancelled: 'Google sign-in was cancelled. You can try again.',
  account_link_required: 'An account already uses this email. Sign in with your password. To use Google as well, press “Forgot password?” once and set a new password.',
  google_failed: 'Google sign-in did not work. Please try again.',
};

const note = new URLSearchParams(window.location.search);
const errorCode = note.get('authError');

// '' when nothing went wrong
export const googleError = errorCode ? MESSAGES[errorCode] || MESSAGES.google_failed : '';

// the key from the email link, or null
export const resetToken = note.get('resetToken');

if (errorCode || note.get('auth') || resetToken) {
  const page = resetToken ? 'reset' : errorCode ? 'login' : 'dashboard';
  window.history.replaceState(null, '', `/#/${page}`);
}
