/*
 * Form checks for the login page, matching the field rules in the MES 2027 API guide (§2)
 * so the UI and the server agree on what counts as valid.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_PASSWORD_BYTES = 72; // the guide's password limit, counted in UTF-8 bytes

/* the guide says emails are trimmed and lowercased */
export const normaliseEmail = (v) => v.trim().toLowerCase();

export const passwordBytes = (v) => new TextEncoder().encode(v).length;

export function checkEmail(raw) {
  const v = normaliseEmail(raw);
  if (!v) return 'Enter your email address.';
  if (!EMAIL.test(v)) return 'Enter a valid email address, like name@example.com.';
  return '';
}

/* Sign-in only needs a password. The 12-character minimum is a registration rule,
   so it is not repeated here: a wrong password should read as wrong, not as too short. */
export function checkLoginPassword(v) {
  if (!v) return 'Enter your password.';
  if (passwordBytes(v) > MAX_PASSWORD_BYTES) return 'That password is longer than any account allows (72 bytes).';
  return '';
}
