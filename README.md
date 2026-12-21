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

On arrival an intro plays over the page (`src/site/intro`): the MES 01 → X opening film from the team repo (`src/components/mes/opening`). Once it settles on its resting star it fades into the tower-game landing page. "Skip intro" or Esc jumps straight to the landing page.

| Order | Section | Folder |
|---|---|---|
| 1 | Landing: MES X logo, tagline, MES 2026 photos | `src/site/landing` |
| 2 | Speakers | `src/speakers` |
| 3 | Agenda, "The Ascent Route" | `src/agenda` |
| 4 | Events, compact plates in the agenda's style | `src/site/components/EventsAscent.jsx` |
| 5 | Build · Learn · Connect · Launch | `src/site/pillars` |
| 6 | Sponsors | `src/sponsors` |
| 7 | Passes | `src/site/pages/Home.jsx` |
| 8 | Gallery, "Picture the possibility" | `GallerySection` in `src/site/components/Experience.jsx` |
| 9 | Games, starting with the Tower of NIRMAN | `src/site/game/Arcade.jsx` |
| 10 | FAQ | `src/site/pages/Home.jsx` |
| 11 | Footer | `src/footer` |

Colours are shades of the five official colours only (Sepia, Sanguine, Linen, Camo, Pine). The home page flow is sepia landing → linen speakers → sage programme (agenda + events) → grove pillars → linen sponsors → sanguine passes → parchment gallery → sepia games → camo FAQ → pine footer: red is kept for arrival, the pass and play, neighbouring sections are at least 19 L* apart, and all text passes WCAG AA. The reasoning and every override live in `src/site/styles/flow.css`; section tones are in `src/site/lib/useTones.js` and `src/site/styles/tones.css`. The formal MES X logo is `src/site/brand/MesxLogo.jsx`.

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
