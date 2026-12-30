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
| `src/styles/quillo-both.css` | What the two Quillo case studies share |
| `src/styles/lead.css` | Audit, Checklist, Sprint and Page not found, `ld-` names |
| `src/styles/move.css` | The transition between pages |
| `src/styles/hello.css` | The hello loader on the home page |
| `src/styles/home.css` and one file per page | Only what that page alone has |

Phones: case studies, the Header and Footer change at 767px, lead pages below 1024px. Case studies tighten below 1280px.

## Components: Figma and code
| Figma | Code |
| --- | --- |
| Header, Menu, Menu button | `src/components/home/Header.astro` |
| Logo · outline unfold (Dev spec 14) | `src/components/home/Logo.astro`, moved by `setUpLogo` and `setUpMenu` in `src/scripts/shared.ts` |
| Footer | `src/components/home/Footer.astro` |
| Footer F (Dev spec 15) | `src/components/home/FooterMark.astro`, moved by `setUpFooterMark` in `src/scripts/shared.ts`. The hand-drawn line it shares with the Logo is `LogoLine.astro` |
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
| Icons | `src/components/Icon.astro`. The home page draws every arrow with it; other pages still type theirs |
| Icon button | `.round` in `home.css`, used by the reviews in `KindWords.astro` |
| Client review, Company logo | `.quote__slide` and `.quote__logo` in `src/components/home/KindWords.astro`; words and logos in `featuredQuotes`, `src/data/home.ts` |
| Home work card, Side project card | `.case` and `.fan__card` in `src/components/home/Work.astro`; lists in `src/data/home.ts` |
| Project preview | `.peek` in `src/components/home/About.astro` |
| Project card, Statement, Flow step, Stats row, Stat | No shared component in code yet. Make one the first time a page needs it. |

In code, with no Figma component yet:
| Part | Code |
| --- | --- |
| Form field | `src/components/Field.astro` |
| Closing panel (Sprint, Checklist) | `src/components/ClosingPanel.astro` |
| Portrait | `src/components/Portrait.astro` |
| Checklist | `src/components/Checklist.astro` and `src/scripts/checklist.ts` |
| Case study opening, picture, notes row, caption | `Opening`, `Shot`, `Notes` in `src/components/case/`, `.cp-caption` |
| Page transition (Dev spec 13) | `src/scripts/move.ts` and `src/components/Arrive.astro` |
| Hello loader (Dev spec 12) | `src/components/home/Hello.astro` and `src/scripts/hello.ts` |

Shared behaviour (menu, magnetic buttons, clock) is in `src/scripts/shared.ts`. Forms are in `src/scripts/forms.ts`.

On phones the menu button leaves after 24px of scrolling down and is back after 8px up (`setUpMenuButton` in `shared.ts`). It always shows at the top of a page, on keyboard focus and while the menu is open. Links in the menu and footer are at least 44px tall to tap; the extra is padding, so the look stays the same.

## Case study sizes
Taken from Figma at 1440 and 390 wide.
- `--u` is one Figma pixel inside a panel. It grows and shrinks with the panel. `--frame` is the panel's width in Figma: 1408 on desktop (1392 on Tape) and 374 on phones. Place and size drawings with it.
- Space between parts is set on the part, in the page: `--after` (desktop) and `--after-phone` below it, `--before` above it, `--top` inside its top edge, `--gap-head` under its heading.
- `cp-part--last` is the last story part, before "See it live". `cp--lab` is on every Lab study.
- Buttons: 56 high with 18px words on desktop, 50 high with 17px words on phones.
- Page colours stay in the story. The Header, Menu, menu button, More projects and Footer use the site's black (`#121212`).
- More projects: cards on `#f5f5f5`, one row to swipe on phones, a black "See all work" card.
- The footer's corners are 20 on phones.
- Phones narrower than 390px (a folded Galaxy Z Fold is about 344px): the opening's words shrink with its picture, so words never sit on a picture. Test every new page at 344px and 320px.
- Tablet and open-Fold designs are version 2. Don't build them until they are drawn.

## Look alike, still different
These have different sizes in the designs, so they were left as they are. Merge them once Figma settles on one.
- Small labels: `cp-label`, `ld-label`, `rs-label`.
- Panels on the lead pages and the case studies.
- The small buttons on the checklist, `ck-btn`.
- The caption on the MightyOcto website page, `mw-caption`.

## Base styles
`global.css` and `tokens.css` hold the reset and a few older values the skip link and the unused Quillo demo still read. New work uses `system.css`.

`src/components/quillo/` is kept for later (see `docs/quillo-context.md`). No page uses it.
