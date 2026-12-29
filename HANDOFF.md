# Portfolio build: hand-over (29 Dec 2026)

For whoever continues the build. Facts to check, not permissions.

## Where the code is
- Repo `faruqso/faruq-portfolio` (public), Astro 7, plain CSS and TypeScript. A push to `main` deploys the live site: never do that without Faruq's yes.
- Work is on branch `case-studies`. Tafiya's code is in commit `bedc0aa` in its history (taken out in `d6379b7`).
- Run it: `npm install`, `npx astro dev`. Check it: `npx astro build`. `npx astro check` hangs, so skip it.

## Done
- Magnetic buttons on every new page (`src/scripts/shared.ts`).
- See all work (`/work`), Book a call (`/book`), Résumé (`/resume`).
- Case studies, desktop and phone: Quillo website, Quillo app, Tape, MightyOcto app, MightyOcto website, Clay Eats, Luxora Hotel, Photora, Power Craft, Plumbify, Kujera.
- Shared colours, type and spacing: `src/styles/system.css`.

## Called off by Faruq (29 Dec, 10:23 UTC)
- New designs of Contractors Hub, Ishasplace, Padel Peer and Reedo. Their current live pages stay as they are.
- Tafiya. It was built, then removed. Its code is still in commit `bedc0aa`.

## Left to build
Nothing of these is written yet. Figma file `2hlaEJZRfkcYgS2NbW4HTn`.
1. Audit: page 322:1938. Desktop 322:1939 (sent 322:2078, not sent 322:2220, checklist open 322:2383), phone 322:5941 and 322:6058.
2. Checklist: page 322:6219. Desktop 322:6221, 322:6425, 322:6640, 322:6799, printed sheet 322:6981, phone 322:7058 and 322:7205.
3. Sprint: page 322:7268. Desktop 322:7269, phone 323:1954 and 323:2226. The call button keeps opening the contact form until Faruq answers.
4. Page not found: page 323:2269. Desktop 323:2273, 323:2313, 323:2353, phone 323:2427.
5. Split of real work and explorations, maybe a Lab page: its design is coming from Faruq's Faruq So Brand project, so wait for it. Real work: Tape, Quillo, MightyOcto. Explorations: Clay Eats, Luxora, Photora, Power Craft, Plumbify, Kujera.

Notes for each page (layout, motion, states) stand as "Dev spec" cards left of the frames in Figma. For 1 to 4, words and behaviour stay as in `src/data/leads.ts`, `src/scripts/forms.ts`, `src/components/Checklist.astro` and the current pages. Only the look changes.

## How the pages are put together
- Case study parts: `src/components/case/`, `src/styles/case.css` (`cp-` names), `src/scripts/case.ts`. One page, one stylesheet, one data file, one script.
- `src/data/studies.ts` holds the list of case studies. `built` there decides which ones may be linked. The all work list is `src/data/all-work.ts`.
- Art is placed with Figma numbers: `.cp-at` with `--x --y --w --h --r`, and `--mx --my --mw --mh --mr` for phones, scaled by `--u`.
- Page stylesheets start with `@import './case.css';`. Resets in `home.css` beat single class names, so start selectors with the page's own class.
- `book.css` and `resume.css` are the closest examples for the four pages left: they use the home header, footer and buttons.

## Checked and not checked
- Checked: builds pass, script tests pass on desktop and phone sizes, layouts compared by eye with Figma from a simple renderer.
- Not checked: any page in a real browser, how the motion plays, tablet widths by eye, Safari, Android, sending a real form.

## Still open with Faruq
- Publishing. Nothing goes live without his yes.
- A number shown in the MightyOcto website pictures, and what the résumé PDFs may show (no new PDFs are on this branch).
- "See all work" on the phone home page, and whether Sprint's button opens Book a call.
- Two video buttons are left out until the videos exist (MightyOcto app, Clay Eats).
