# MES 2027 Frontend

The frontend for Manipal Entrepreneurship Summit 2027, organized by the Entrepreneurship Cell, MIT Manipal. The application uses React and Vite and supports email and Google sign-in through Supabase Auth.

## Getting started

Install Node.js and pnpm, then install the project dependencies:

```sh
pnpm install --frozen-lockfile
```

Copy [`.env.example`](.env.example) to `.env.local` and set the Supabase project URL and publishable key. Start the development server with `pnpm dev`.

## Production build

Run `pnpm build` to generate the site in `dist/`. Use `pnpm preview` to preview the build locally.
