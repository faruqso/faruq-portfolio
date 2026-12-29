# Faruq — Portfolio (Astro)

Personal portfolio scaffolded with **Astro** and a **token-based design system** tuned for Apple-style clarity (system typography, materials, restrained motion).

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:4321`).

## Project structure

- `src/styles/system.css` — shared colours, type, spacing and timing.
- `src/styles/site.css` — the header, menu, footer and buttons every page shares.
- `src/data/site.ts` — site details, links, projects.
- `src/components/` — reusable UI.
- `DESIGN_SYSTEM.md` — the design rules and the list of components. Read it before changing a page.

## Contact form

Enquiries are sent through [Web3Forms](https://web3forms.com) — no server, works on any
static host. To switch it on:

1. Go to [web3forms.com](https://web3forms.com) and enter `faruq.soremekun@gmail.com`.
2. Copy the access key that arrives by email.
3. Paste it into `formAccessKey` in `src/data/site.ts` and redeploy.

Until that key is set, the form falls back to opening the visitor's own email app.
The key is safe to commit: it only ever delivers to the address it was issued for.

## Deploying

Live at https://faruq-portfolio.faruqso.workers.dev (Cloudflare Workers static assets,
config in `wrangler.jsonc`).

- **By hand:** `npm run deploy` builds and uploads in about 15 seconds.
- **Automatically:** every push to `main` deploys via `.github/workflows/deploy.yml`, once the
  `CLOUDFLARE_API_TOKEN` repository secret exists:
  1. Cloudflare → My Profile → API Tokens → Create Token → **Edit Cloudflare Workers** template.
     Account Resources: *Faruq.soremekun@gmail.com's Account*. Zone Resources: *All zones*.
  2. Create it and copy the token (it is shown once).
  3. In a terminal: `gh secret set CLOUDFLARE_API_TOKEN --repo faruqso/faruq-portfolio`,
     then paste the token when asked.
  4. Re-run the last workflow: `gh workflow run deploy.yml --repo faruqso/faruq-portfolio`.

## Next steps

1. Write the remaining **case studies** in `src/data/caseStudies.ts` (only MightyOcto is complete).
2. Add real **case-study imagery** under `public/images/case/`.

Design reference: [My Portfolio (Figma)](https://www.figma.com/design/vhlLgMolyG4hGXv8VqLcl0/My-Portfolio?node-id=4042-185337)

## Commands

| Command | Action |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
