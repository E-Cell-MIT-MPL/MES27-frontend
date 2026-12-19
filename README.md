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

On arrival an intro plays over the page (`src/site/intro`): the MES 01 → X opening film (`src/components/mes/opening`), then its resting star becomes the MES X origin (point of light → rays → ridge → MES X wordmark, from MESX_V1), then it fades into the tower-game landing page. "Skip intro" or Esc jumps straight to the landing page.

| Order | Section | Folder |
|---|---|---|
| 1 | Tower game landing | `src/site/game` |
| 2 | Build · Learn · Connect · Launch pillars (from MESX_V1) | `src/site/pillars` |
| 3 | Agenda, "The Ascent Route" | `src/agenda` |
| 4 | Summit, drawn in the agenda's style | `src/site/components/SummitAscent.jsx` |
| 5 | Speakers | `src/speakers` |
| 6 | Sponsors | `src/sponsors` |
| 7 | Passes | `src/site/pages/Home.jsx` |
| 8 | Games (arcade) | `src/site/game/Arcade.jsx`, `ArcadeSection` in `src/site/components/Experience.jsx` |
| 9 | Gallery, "Picture the possibility" | `GallerySection` in `src/site/components/Experience.jsx` |
| 10 | FAQ | `src/site/pages/Home.jsx` |
| 11 | Footer | `src/footer` |

`src/site/styles/sections.css` is the only glue: it stops the shell's global type rules from leaking into the team sections. The nav list lives in `src/site/data/content.js` and `src/footer/footerData.js` (keep them the same).

The forum "click to enter" gateway from nirman-unified is still in `src/site/gateway`; set `SHOW_GATEWAY` in `src/site/App.jsx` to use it instead of the intro.

## Section previews

| Page | Shows |
|---|---|
| `/footer.html` | footer only |
| `/speaker-demo.html` | speakers only |
| `/sponsor-demo.html` | sponsors only |
| `/agenda-demo.html` | agenda (React) only |
| `/agenda.html` | agenda static prototype |

`src/app/mes/page.tsx` is the Next.js page from the E-Cell site the opening film came from. It is kept for reference and is not part of this Vite build.
