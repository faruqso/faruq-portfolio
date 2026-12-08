# Quillo: full project context

> **Handoff brief.** Paste this whole file into any new chat or project (Claude, Claude Code, Cursor, Codex) as the starting context. It covers Quillo from day one (2026-11-15) to where it stands now (2026-12-08).
> Keep it current: when something changes, update the "Where it stands" and "Timeline" sections.

---

## 1. What Quillo is

Quillo is Faruq So's own startup concept: **a native mobile app for editing a website that runs on a headless CMS**, from your phone.

- **Tagline:** "CMS in your pocket" / "Your website, right in your *pocket*."
- **Problem:** Headless CMSs (Sanity, Contentful…) made sites faster to build, but editing still means opening a laptop. The café owner changing today's menu, the agent with fresh listing photos, the marketer approving a post between meetings all have to wait until they're at a desk.
- **Positioning:** a **companion, not a copy** of the CMS studio. It does the small, urgent jobs well: quick text edits, camera uploads, approvals, scheduling and offline drafts. Schema changes and big restructures stay in the desktop studio.
- **Strongest business angle:** selling **white-label branded apps to agencies** (each client gets their own app, e.g. the "Northwind Realty" demo brand).
- **Two roles for the project:** a possible real startup, and Faruq's flagship self-initiated portfolio case study.

### CMS support (wording must stay identical everywhere)

| CMS | Status label |
|---|---|
| Sanity | **Live in beta** (first) |
| Contentful, Strapi | **Next up** |
| Storyblok, Payload, Prismic, Hygraph, WordPress | **Planned** |

Keep WordPress in the planned list (it's in Figma node 22:696). Long-term goal: support every major CMS.

### Pricing (from the landing page design)

- **Solo:** $0
- **Pro:** $12 per site
- **Agency:** $8 per client site

### Copy rules

- **Never invent** stats, users, testimonials, waitlist numbers or customer logos.
- Main CTA: **"Join the waitlist"**. "Book a demo" is for agencies only.
- No public contact email (hello@quillo.app was deliberately left out).
- Status is honest: **"Designed, not shipped. Yet."** It's a concept, not a built product.

---

## 2. The key technical constraint (and the design answer)

**Sanity has no public "Sign in with Sanity" OAuth for third-party apps** (checked 2026-11-15). So a normal login onboarding is impossible.

The design answer:
1. The developer installs a **Quillo Sanity Studio plugin** once. It adds a "Quillo" tool tab in Studio that shows a **QR code** containing an editor token.
2. The editor **scans the QR** with the Quillo app (screen 10 "Scan to connect").
3. Fallback: **paste an API token** (screen 10b "Paste token").
4. The developer runs `npx sanity schema deploy` so the app can read the content model.
5. **Custom Studio fields** (custom input components) appear as **read-only previews** in the app.

### MVP estimate (if it gets built)

React Native / Expo app + a small backend (webhooks, push notifications). About **2–3 months for one developer**.

---

## 3. Brand and visual system

- **Inspiration:** Omar Yassir's "Wavy" eSIM landing (sky blues, glass cards, 3D stickers) and the "Cashbud" hero (phone centred on a sky + green hill with floating glass cards).
- **Theme:** "Sky, glass and a lime spark."
- **Type:** Plus Jakarta Sans, with an **Instrument Serif italic** accent word (e.g. "*pocket*").
- **Colours:** primary blue `#2F5BFF`, lime `#C8F25A`, sky blues, glass cards.
- **Demo content:** "Crumb & Co. Bakery" (main demo site), "Northwind Realty" (white-label agency brand). Avatars: Amara, Marcus, Priya.

---

## 4. Figma files

### A. Product file: "Quillo — CMS in your pocket"
- Key: `PPB0ylB7BL6BnvhgS5vXrO` (team "umar faruq's team")
- **Landing page** page: desktop 1440 (node **11:187**) and mobile 390 (node **32:1062**). Sections: hero, CMS picker, 60s demo video block, bento, how it works + dev setup strip, use cases, agencies (dark), comparison, pricing, FAQ, final CTA, footer. An **Assets** section to the left holds the AI-generated source images. **Never delete it.**
- **App screens** page: 24 screens (01–23 plus 10b), the app icon, and a desktop "Studio plugin — Quillo tool" mock.
- **Foundations** page: variables, text styles, Button / Badge / Tab bar / Status bar / Logo components, and a phone mockup component with a swappable screen.
- Gotcha: in this file, binding a colour variable to a paint drops the paint's opacity, so tints use raw colours with opacity.

### B. Portfolio file: "My Portfolio"
- Key: `vhlLgMolyG4hGXv8VqLcl0`, page "Portfolio website"
- Frame **"Quillo — Case study"** (node `4135:176980`), next to the other case studies.
- Also there: "Quillo/Phone" component (`4137:176990`), "Motion notes for the build" frame (`4139:177089`), source images section (`4139:177122`).
- The frame was updated on 2026-11-18 to match the build (Try the flow block, single phone with theme switch, offline signal switch). It does **not** yet show the coded hero or the live landing demo.

### Working rule
New portfolio pages are **designed in Figma first, approved by Faruq, then built exactly**, motion included. When a Figma frame exists, **reproduce it 1:1, never paraphrase or condense it.**

---

## 5. The case study on the portfolio site

- Live URL: **https://faruqso.com/work/quillo** (Astro site, deployed to Cloudflare, auto-deploys on push to `main`).
- Repo: `C:\Users\HP\Documents\Faruq So\Codes\Faruq Portfolio`
- Homepage card: **second**, after MightyOcto, labelled self-initiated, links via the optional `href` on Project (`src/data/site.ts`).
- Card images: `public/images/work/quillo.webp`, `quillo-mobile.webp`. OG image: `public/images/og/quillo.png`/`.svg`.

### Page sections (copy in `src/data/quillo.ts`)
01 The problem · 02 The decision ("A companion, not a copy") · 03 The constraint ("Designing around a missing login") · 04 The core flow ("From pocket to published": Home → Editor → Camera → Publish → Published) · 05 Real conditions (offline, review changes, notifications, lock screen) · 06 The business (white-label for agencies) · 07 Brand system · 08 Landing page · 09 Where it stands ("Designed, not shipped. Yet.")

### Code map
| What | Where |
|---|---|
| Page | `src/pages/work/quillo.astro` |
| Case-study copy | `src/data/quillo.ts` |
| Landing page copy | `src/data/quillo-landing.ts` |
| App screens, coded in HTML/CSS (not PNGs) | `src/components/quillo/app/` — `Device.astro` (scales a true 393×852 screen), `Icon`, `StatusBar`, `TabBar`, `qr.ts`; `screens/`: Home (brand `quillo`/`northwind`), Editor, PublishSheet, Camera, Published, Scan, Token, Connect (02), Media (06), Content (offline), Review, Notifications, Lock |
| App styles (Figma tokens) | `src/styles/quillo-app.css` |
| Interactive blocks | `CodedHero`, `FlowPrototype` ("Try the flow"), `ScanDemo`, `OfflineDemo`, `ThemeSwitch` (Quillo/Northwind), `StudioPlugin` (interactive Studio mock) in `src/components/quillo/` |
| Landing demo | `LandingDemo.astro` wraps `landing/SiteDesktop.astro` (1440 artboard) and `landing/SiteMobile.astro` (390), rebuilt 1:1 from Figma; scales each artboard to fit, custom overlay scrollbar, Desktop/Mobile switch, auto-picks Mobile on phones, autoplay cursor tour that hands control to the visitor |
| Landing styles | `src/styles/quillo-site.css` |
| Images (photos only) | `public/images/case/quillo/` and `photos/` (2x WebP) |
| Case-study approach notes | `docs/case-study-playbook.md` (Quillo = bespoke "interactive story" template) |

### Preview
- `.claude/launch.json` has `astro-dev` (port 4321) and `quillo-preview` (build to `.preview-quillo`, then `astro preview` on 4330).
- If the browser pane is hidden: make a temporary `src/pages/lab-landing.astro` and screenshot with headless Playwright Chromium (`~/AppData/Local/ms-playwright/chromium-1243`, `--screenshot`).

---

## 6. Videos

- Remotion project: `C:\Users\HP\Documents\Faruq So\Codes\Quillo Videos` (separate from the portfolio repo). Script: `voiceover-script.md`.
- Rendered (`out/`):
  - `quillo-walkthrough-1080p.mp4` — 56s walkthrough with subtitles (for the site / case study)
  - `quillo-launch-4x5.mp4` and `quillo-launch-9x16.mp4` — 15.5s launch cuts (LinkedIn / social)
- Voice-over: ElevenLabs voice "Bella", take 2 of each script. Made on the **free plan**: the paid Starter plan is needed for commercial use before publishing the final videos.
- Screens in the videos are 1x exports; re-export at 2x for sharper output (2x PNGs are in `~/quillo-2x`).

---

## 7. Timeline

| Date | What happened |
|---|---|
| 2026-11-15 | Idea started. Figma product file built: landing page, 24 app screens, foundations. Sanity OAuth gap found; QR + Studio plugin flow designed. Phase A (audit fixes) and Phase B (additions) done. |
| 2026-11-17/18 | Phase C: Remotion videos rendered (walkthrough + launch cuts). Phase D: case study designed in My Portfolio Figma, then built at `/work/quillo`. |
| 2026-11-18 | Rebuild: every app screen became coded HTML/CSS; coded hero, interactive Studio plugin, live landing demo added. |
| 2026-11-19 | Cursor edited the Quillo files (swapped WordPress for Keystone, broke Device sizing). All Cursor edits were reverted at Faruq's request (backup in `~/quillo-cursor-backup-2026-11-19`). The condensed landing demo was rejected and rebuilt 1:1 from Figma (old version backed up in `~/quillo-raw/LandingDemo.condensed.bak.astro`). Committed: `8cfb162` (case study, standalone pages, SEO, resume) and `84c41c7` (landing demo rebuilt 1:1, prototypes refined). |
| 2026-11-20 | LinkedIn post "Quillo: why I'm building it" + photo, posted via Buffer. |
| 2026-11-22 → 12-03 | Quillo used in LinkedIn content (e.g. "So for Quillo I rebuilt every screen in code…") and outreach copy. No further product changes. |

---

## 8. Where it stands (2026-12-08)

**Done**
- Product design in Figma (landing desktop + mobile, 24 app screens, Studio plugin mock, foundations).
- Case study live at faruqso.com/work/quillo, all committed and pushed (`main` in sync with `origin/main`).
- Demo and launch videos rendered.

**Open / next options**
1. Update the "Quillo — Case study" Figma frame to show the coded hero and live landing demo (Figma lags the build).
2. Upgrade ElevenLabs to Starter (or re-voice) before publishing the videos commercially; re-render with 2x screens.
3. Validate the startup: a real waitlist page (quillo.app or similar), talk to Sanity agencies about white-label.
4. Build the MVP: Expo app + Sanity Studio plugin + small backend (webhooks, push), Sanity only first.
5. Add a reflection block to the case study once there's real learning or validation (per the playbook).

---

## 9. How Faruq likes to work (for whoever picks this up)

- Designer who builds. Figma for sign-off, then code that matches it exactly, motion included. Every section icon on his site is animated.
- Prefers concrete briefs, paste-ready output and checklists. Writes casually; don't nitpick typos.
- Terminal is Windows PowerShell 5: give commands without `&&`.
- Don't invent facts. Verify before claiming.
- Don't delete the Figma Assets section, and don't let another tool "simplify" Figma-faithful code.
