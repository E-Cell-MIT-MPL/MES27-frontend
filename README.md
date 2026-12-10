# MES 2027 authentication lab

This is a small, separate React/Vite frontend for testing MES 2027 authentication before integrating it into the main website. It supports Google OAuth and email/password through **one Supabase Auth project**. Express and MongoDB integration is visible in the signed-in panel when the API is ready.

## Run locally

1. Install Node.js and pnpm, then run `pnpm install` in this folder.
2. Copy `.env.example` to `.env.local`.
3. In the Supabase project's Connect dialog, copy the **Project URL** and **publishable key** into `.env.local`. Never use a secret or `service_role` key in a `VITE_` variable.
4. Run `pnpm dev` and open the address Vite prints, normally `http://localhost:5173/`.
5. In Supabase Authentication > URL Configuration, allow the exact local return URL. Use the same URL for the Google sign-in and email confirmation redirect. Configure Google as an Auth provider separately.

If the Supabase URL and publishable key are missing, sign-in buttons show a temporary-unavailable message. Restart Vite after editing `.env.local`.

## Express API test contract

Set `VITE_API_URL` to the base URL of the Express API, for example `http://localhost:8080`. This is optional until the backend is ready. The page sends `Authorization: Bearer <Supabase access token>` for both routes below.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/auth/me` | Return the MongoDB MES profile associated with the verified Supabase user ID, or indicate that profile completion is needed. |
| POST | `/auth/profile` | Create or complete the signed-in participant profile. The body includes `name`, `phone`, `userType`, and `regNumber` for MIT. |

The backend must derive the Supabase user ID from the **verified** token, not from the request body. It must assign the participant role server-side, enforce a unique `supabaseId` in MongoDB, and return safe JSON errors. Add the frontend origin to Express CORS before testing across ports or hosts. Profile controls appear on the page when `VITE_API_URL` is set.

## Shared staging deployment

The same page can be hosted at a stable staging URL for teammates. In the frontend host's environment settings, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then redeploy. Add the hosted URL to Supabase's Redirect URLs and add its origin in Google Cloud as an authorized JavaScript origin. For the full Express/MongoDB test, deploy a staging API and use a test MongoDB database. Set `VITE_API_URL` to the staging API URL in the frontend host's environment settings. Do not point staging at production participant data.

## Checks before integration into the main site

- Email signup, confirmation, login, password recovery, and sign-out.
- Google sign-in, return to this page, and sign-out.
- Same email using both methods resolves to one Supabase identity and one MES profile.
- `/auth/me` accepts a valid token and rejects missing, expired, or modified tokens.
- Repeating profile submission does not create duplicate MongoDB users.
- No passwords, access tokens, or secret keys appear in logs or commits.

The final MES site can reuse the auth calls and API contract. Its domain will need its own allowed redirect URL and Google authorized origin. Production should use its own configuration and database.
