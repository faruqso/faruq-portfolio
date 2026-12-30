# Portfolio build: hand-over (29 Dec 2026)

For whoever continues the build. Facts to check, not permissions.

## Where the code is
- Repo `faruqso/faruq-portfolio` (public), Astro 7, plain CSS and TypeScript. A push to `main` deploys the live site: never do that without Faruq's yes.
- Work is on branch `case-studies`. Tafiya's code is in commit `bedc0aa` in its history (taken out in `d6379b7`).
- Run it: `npm install`, `npx astro dev`. Check it: `npx astro build`. `npx astro check` hangs, so skip it.

## Done
- Magnetic buttons on every new page (`src/scripts/shared.ts`).
- Work (`/work`, real work on a grid) and Lab (`/lab`, explorations as loose prints), both from `src/components/Room.astro`. Book a call (`/book`), Résumé (`/resume`).
- Case studies, desktop and phone: Quillo website, Quillo app, Tape, MightyOcto app, MightyOcto website, Clay Eats, Luxora Hotel, Photora, Power Craft, Plumbify, Kujera.
- Audit (`/audit`), Checklist (`/checklist`), Sprint (`/sprint`) and Page not found (`404`).
- One design system: `DESIGN_SYSTEM.md` has the rules and the component list. The same header, menu and footer are on every page.
- The code uses Figma's token names, buttons, icons and Footer F ("Design system" page, 30 Dec).
- `/book` opens from every call button, Sprint included. "See all work" is on the home page on desktop and phones.

- Homepage fix (Figma page "Homepage fix", node 463:8538, 30 Dec): built from the notes beside each row, on phone, tablet and desktop. The extra reviews on the Figma page "Reviews" are not decided, so they are not in.

## Called off by Faruq (29 Dec, 10:23 UTC)
- Contractors Hub, Ishasplace, Padel Peer and Reedo. Their pages are gone and the old links go to `/work` (`public/_redirects`). Ishasplace stays on the résumé as client work.
- Tafiya. It was built, then removed. Its code is still in commit `bedc0aa`.

## Left to build
Figma file `2hlaEJZRfkcYgS2NbW4HTn`. Nothing drawn is left to build. Two videos are missing (see "Still open").

## How the pages are put together
- Case study parts: `src/components/case/`, `src/styles/case.css` (`cp-` names), `src/scripts/case.ts`. One page, one stylesheet, one data file, one script.
- `src/data/studies.ts` holds the case study cards. Every project and its `kind` (work or lab) is in `src/data/all-work.ts`; addresses and counts come from there. To move a project: change `kind`, move its page between `src/pages/work` and `src/pages/lab`, add a redirect.
- The Lab's places and turns are copied from Figma: `src/scripts/wall.ts` and the `data-slot` rules in `all-work.css`.
- On phones the Work page is one card to a row, each square with its words (Figma 360:4682).
- The footer's two link columns are `sitemap` in `src/data/home.ts`. The side menu does not list the Lab, as Faruq asked.
- Art is placed with Figma numbers: `.at` with `--x --y --w --h --r`, and `--mx --my --mw --mh --mr` for phones, scaled by `--u`.
- In a page, import the layout first and the page's stylesheet last. `node scripts/check-styles.mjs` tests it after a build. Resets in `site.css` beat single class names, so start selectors with the page's own class.
- The hello loader (Dev spec 12) is `src/components/home/Hello.astro`, `src/styles/hello.css` and `src/scripts/hello.ts`; its words are `hellos` in `src/data/home.ts`. It plays once per browser session, only on a plain arrival at the home page. To see it again, open a new private window. A new word in another script needs its letters added to `src/assets/fonts/hello-*.woff2`.
- The refresh opening is `src/scripts/stack.ts`: when Home loads without the hello loader or a page transition, the hero photos land on the pile one by one, then spread. `STEP` is the time between photos. The script in the head of `src/pages/index.astro` picks the loader (`is-hello`) or this (`is-stacking`) before the first paint. Reduced motion gets neither. Faruq approved it from a trial on 30 Dec; it is not drawn in Figma.
- The page transition (Dev spec 13, with the later rule that the curve matches the page you open) uses the browser's View Transitions: `src/scripts/move.ts` is the page you leave, `src/components/Arrive.astro` the page you reach, `src/styles/move.css` the motion. The curve has the colour of the page you open. The old page dims, or gets a 16% white wash when both are dark. When an old page or section shrinks behind a curve, only its contents do: its colours stay full width (`src/scripts/edges.ts` reads them for page moves; Home and the résumé scale their hero's inner block). The curve never shows the page's name or any other text; on a slow page it holds as a plain colour (Dev spec 13B, 30 Dec). Each page's top colour is in `src/data/page-tops.ts`. A page with a new kind of opening block adds it to `parts` in `Arrive.astro`. "See all work" and the Work and Lab switch keep their own motion. Browsers without it (Firefox) open the page with a short fade.
- The F's motion (Dev spec 14) is the one way "f." becomes "faruqso.": on the header's hover on desktop, and as the name in the open menu. `src/components/home/Logo.astro` is the mark, used by both. In `src/scripts/shared.ts`, `logoDrawer` draws any moment from 0 to 0.95s, and leaving runs the same value back 1.4 times faster. The menu's copy is white and cut to the sheet's shape; on phones the header's own copy moves with it, so the colour changes at the sheet's edge. Closing folds the name first, then the sheet leaves. A menu link to another page plays no closing.
- The footer's F (Dev spec 15) is `src/components/home/FooterMark.astro`: the header's F, large, opening onto "faruq" and "so." in 1.05s. It is a button. A mouse opens it by hovering; a finger, a pen, Enter or Space opens and closes it, and it closes when the footer leaves the screen. It goes by the pointer, not the screen width. Phones have it in its own row under the email. With reduced motion the two crossfade.
- Home's reviews: every review shares the same two rows (`.home .quote__slide`), so nothing moves when they change. Test a new quote at 344 and 320. An arrow or the pause button stops them until play is pressed.
- Home's work cards: a covered card goes 50% dark, then 70% under two or more (`--shade`, set in `src/scripts/home.ts`). On short laptops the Role, Year and Stage row hides when there is less than 24px above it.
- Audit, Checklist, Sprint and 404 share `src/styles/lead.css` (`ld-` names). Each has its own stylesheet and script beside it. Words are in `src/data/leads.ts`.
- `src/components/Checklist.astro` is only the list. `src/scripts/checklist.ts` counts and saves the ticks for any `[data-checklist]` part. The audit page links to `/checklist`; its pop-up was removed on 29 Dec.
- `src/scripts/forms.ts` sends the form and fires an `enquiry` event (`sending`, `sent`, `failed`). The audit page draws those states.

## Checked and not checked
- Every page was measured against its Figma frame at 1440 and 390 wide, then compared side by side in Chromium (29 Dec). Page heights are within a few pixels, except where real words are longer or a button is left out.
- Every page opens at 1440, 1024, 390, 344 and 320 wide with no sideways scroll, missing pictures, script errors or dead links. 344 is a folded Galaxy Z Fold.
- Not checked: Safari, a real Android phone, sending a real form.
- Differences kept on purpose: real quotes and email, X instead of Dribbble, only the projects still on the site, Work and Lab as two pages (the list drawing in Figma still shows "All work").
- Version 2: tablet and open-Fold layouts.

## Still open with Faruq
- Publishing: Faruq asked for this work to go live once finished (29 Dec). Ask again before the next push to `main`.
- The résumé PDFs were rebuilt on 29 Dec from `scripts/resume`, and Faruq approved them for now.
- Two video buttons are left out until the videos exist ("Walk through it with me" on the MightyOcto app, "Watch one order" on Clay Eats).
