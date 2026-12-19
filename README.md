# MES27-frontend

NIRMAN · MES 2027, the 10th Manipal Entrepreneurship Summit by E-Cell MIT Manipal.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:5173  → full site
pnpm build
```

## How the site is put together

`index.html` loads the full site from `src/site/` (the NIRMAN shell from nirman-unified: nav, router, tower game, summit, events, passes, FAQ, About/Team/Pass pages, arcade, gallery). The sections each team member built stay in their own folders and are dropped into the home page in `src/site/pages/Home.jsx`:

| Order | Section | Folder |
|---|---|---|
| 1 | MES 01 → X opening film | `src/components/mes/opening`, data in `src/data/mesOpening.ts` |
| 2–4 | Tower game, Summit, Events | `src/site` |
| 5 | Speakers | `src/speakers` |
| 6 | Agenda | `src/agenda` |
| 7 | Passes | `src/site` |
| 8 | Sponsors (directly after Passes) | `src/sponsors` |
| 9 | FAQ, Nirman idea, Arcade, Gallery, Wall | `src/site` |
| 10 | Footer | `src/footer` |

`src/site/styles/sections.css` is the only glue: it stops the shell's global type rules from leaking into the team sections. The nav list lives in `src/site/data/content.js` and `src/footer/footerData.js` (keep them the same).

The forum "click to enter" gateway from nirman-unified is still in `src/site/gateway`, switched off with `SHOW_GATEWAY` in `src/site/App.jsx` because the opening film is now the intro.

## Section previews

| Page | Shows |
|---|---|
| `/footer.html` | footer only |
| `/speaker-demo.html` | speakers only |
| `/sponsor-demo.html` | sponsors only |
| `/agenda-demo.html` | agenda (React) only |
| `/agenda.html` | agenda static prototype |

`src/app/mes/page.tsx` is the Next.js page from the E-Cell site the opening film came from. It is kept for reference and is not part of this Vite build.
