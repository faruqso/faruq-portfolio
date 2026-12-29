# Design system

One place for how this site looks. Read it before making or changing a page. Figma leads: the page "Design system" in file `2hlaEJZRfkcYgS2NbW4HTn` holds the components, and the code follows its names.

## Rules
1. Nothing is defined twice. If a part appears on two pages, it is one component or one class, and both pages use it.
2. Every page uses `src/layouts/Layout.astro`. It brings the Header, Menu, Menu button, Footer, fonts and shared styles. No page makes its own.
3. The navigation is the same on every page. Only two things may change: white links on a dark page, and the Next page word (or the question) in the Footer.
4. On every page the last section ends in a curve that bulges over the footer and straightens as you scroll. Layout places it (`FooterCurve.astro`), so a page never adds its own. A page that doesn't end in white sets `--curve` to the colour it ends in. With reduced motion the edge is straight.
5. Colours, type, corners, spacing and timing come from `src/styles/system.css`. A project's own brand colours stay in that project's stylesheet.
6. In a page, import `Layout` (or `CaseLayout`) first and the page's fonts and stylesheet last, so the page's rules win. After a build, `node scripts/check-styles.mjs` tests this.
7. Start a page's selectors with the page's own class. `.at`, `.print`, `.face` and `.field` are shared names: do not reuse them for something else.
8. Take a part out only when nothing uses it.
9. Everything works with `prefers-reduced-motion`, a keyboard, and at 320px wide.
10. New shared part: add it in Figma first, then in code under the same name, then in the list below.

## Where styles live
| File | Holds |
| --- | --- |
| `src/styles/system.css` | Every shared value |
| `src/styles/site.css` | Reset, buttons, Header, Menu, Footer |
| `src/styles/parts.css` | `.at` (drawings placed with Figma numbers), `.print` (photo with a white edge), `.face`, `.field`, the `rise-in` motion |
| `src/styles/case.css` | Case study parts, `cp-` names |
| `src/styles/lead.css` | Audit, Checklist, Sprint and Page not found, `ld-` names |
| `src/styles/home.css` and one file per page | Only what that page alone has |

Phones: case studies and lead pages change below 1024px, the Header and Footer at 767px.

## Components: Figma and code
| Figma | Code |
| --- | --- |
| Header, Menu, Menu button, Logo · outline unfold | `src/components/home/Header.astro` |
| Footer | `src/components/home/Footer.astro` |
| Footer curve | `src/components/FooterCurve.astro` |
| Motion button | `src/components/home/MagButton.astro` |
| Button | `.btn` in `site.css`, drawn by `MagButton.astro`; `.ld-btn` in `lead.css` sets the large size |
| Fact | `src/components/case/Facts.astro` |
| Number card | `src/components/case/Numbers.astro` |
| Choice card | `src/components/case/Choice.astro` |
| Part heading | `src/components/case/PartHead.astro` |
| In short | `src/components/case/InShort.astro` |
| See it live | `src/components/case/SeeItLive.astro` |
| Live button | `MagButton`, set by each case study page and inside `SeeItLive.astro` |
| More projects | `src/components/case/MoreProjects.astro` |
| Project card, Statement, Flow step, Stats row, Stat | No shared component in code yet. Make one the first time a page needs it. |

In code, with no Figma component yet:
| Part | Code |
| --- | --- |
| Form field | `src/components/Field.astro` |
| Closing panel (Sprint, Checklist) | `src/components/ClosingPanel.astro` |
| Portrait | `src/components/Portrait.astro` |
| Checklist | `src/components/Checklist.astro` and `src/scripts/checklist.ts` |
| Case study opening, picture, notes row, caption | `Opening`, `Shot`, `Notes` in `src/components/case/`, `.cp-caption` |

Shared behaviour (menu, magnetic buttons, clock) is in `src/scripts/shared.ts`. Forms are in `src/scripts/forms.ts`.

## Look alike, still different
These have different sizes in the designs, so they were left as they are. Merge them once Figma settles on one.
- Small labels: `cp-label`, `ld-label`, `rs-label`.
- Panels on the lead pages and the case studies.
- The small buttons on the checklist, `ck-btn`.
- The caption on the MightyOcto website page, `mw-caption`.

## Base styles
`global.css` and `tokens.css` hold the reset and a few older values the skip link and the unused Quillo demo still read. New work uses `system.css`.

`src/components/quillo/` is kept for later (see `docs/quillo-context.md`). No page uses it.
