<p align="center">
  <a href="https://www.gen-migneron.com">
    <img src="public/og-image.png" alt="Genevieve Perron Migneron — Software development team lead & photographer. Montréal, 45.50° N, 73.57° W." width="100%">
  </a>
</p>

<p align="center">
  <a href="https://www.gen-migneron.com/en"><strong>English</strong></a> ·
  <a href="https://www.gen-migneron.com/fr"><strong>Français</strong></a>
</p>

# gen-migneron.com

My portfolio covers two crafts: leading the teams that ship software, and making photographs.

It's laid out like a magazine spread rather than a template. Warm paper, near-black ink, a single burnt-orange accent, an expressive serif and lots of whitespace leave room for the photographs. Behind that quiet surface is a production-grade Next.js application. It's bilingual from the first line of copy, privacy-first by default and built to keep working when its CMS doesn't.

---

## 01 — Ideas worth a look

**Bilingual by design, not by translation pass.**
Every word a visitor can read or hear comes from Contentful in Canadian English and Quebec French. That includes headings, button labels, screen-reader names, validation errors, 404 pages, cookie controls and SEO metadata. Components contain no hardcoded copy. URLs are localized too:

| Page | English | Français |
|---|---|---|
| Home | `/en` | `/fr` |
| Privacy | `/en/privacy-policy` | `/fr/politique-de-confidentialite` |
| Cookies | `/en/cookie-policy` | `/fr/politique-de-temoins` |

Switching language keeps your place: same page, same section.

**A CMS outage can't take the site down.**
Contentful responses are mapped into zod-validated domain types. When a fetch fails or content comes back incomplete, the site serves a committed *last-known-good* snapshot instead. The snapshot refresh script writes nothing unless both locales validate. Raw translation keys never reach the page.

**Nothing is tracked until you say yes.**
Google Analytics loads only after an explicit opt-in. Before that there's no script, no cookie and no cookieless ping. It uses Google Consent Mode v2 with everything denied by default. Withdrawing consent deletes the `_ga*` cookies. Every cookie and storage item is declared in a typed registry (`src/config/cookies.ts`), and the bilingual cookie inventory on the policy page is generated from it. An end-to-end test watches the network and fails on any analytics request made before consent.

**One source of truth for design.**
`src/config/design-tokens.ts` generates the Tailwind theme, the CSS custom properties and the SCSS breakpoint map. A unit test fails if the generated files go stale.

**A gallery editors can rearrange safely.**
Photographs mix wide and narrow frames with staggered alignment, like a printed layout. Editors pick validated layout variants in the CMS rather than writing CSS, so adding, removing or reordering photos never breaks the composition or the reading order. Portrait, landscape and square images keep their original framing.

**Content updates without redeploys.**
Contentful webhooks hit an authenticated endpoint that revalidates exactly the cache tags affected. Editors can preview drafts in protected Draft Mode in either language.

---

## 02 — The look

| | Token | Hex |
|---|---|---|
| ${\color{#f2efe9}\blacksquare}$ | `paper` | `#f2efe9` |
| ${\color{#17160f}\blacksquare}$ | `ink` | `#17160f` |
| ${\color{#625d53}\blacksquare}$ | `muted` | `#625d53` |
| ${\color{#d6d1c6}\blacksquare}$ | `rule` | `#d6d1c6` |
| ${\color{#a3301c}\blacksquare}$ | `accent`: the darkroom safelight | `#a3301c` |

Dark theme (`colorDark`):

| | Token | Hex |
|---|---|---|
| ${\color{#151410}\blacksquare}$ | `paper` | `#151410` |
| ${\color{#ece8df}\blacksquare}$ | `ink` | `#ece8df` |
| ${\color{#9a9487}\blacksquare}$ | `muted` | `#9a9487` |
| ${\color{#36332c}\blacksquare}$ | `rule` | `#36332c` |
| ${\color{#e2694f}\blacksquare}$ | `accent` | `#e2694f` |

- **Themes:** light and dark follow the system setting; the header toggle overrides it and saves the choice in `localStorage` (`gpm-theme`, strictly necessary, disclosed in the cookie policy).
- **Type:** *Instrument Serif* for display and italic emphasis, **Geist** for copy and `Geist Mono` for small uppercase metadata. All three are self-hosted through `next/font`.
- **Rules of the house:** thin hairlines instead of shadows, no gradients, no decorative animation, mobile-first `min-width` queries only, BEM class names and no `!important`.
- **Accessibility target:** WCAG 2.2 AA. That means skip link, keyboard-operable dialogs with focus restoration, localized alt text, reduced-motion support and accessible form feedback.

---

## 03 — How it fits together

```mermaid
flowchart LR
  CF[Contentful GraphQL] -->|tagged cache| M[mappers + zod]
  S[(committed snapshot)] -->|fallback| L
  M --> L[content layer]
  L --> P[Server Components<br/>src/app/&#91;locale&#93;]
  P --> C[small client islands]
  W[Contentful webhook] -->|POST /api/revalidate| T[revalidateTag]
  T -.-> P
```

Server Components render pages statically by default. Client code is limited to the parts that need it: the language switcher, mobile menu, dialogs, contact form, consent controls and analytics.

| Layer | Stack |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, strict TypeScript |
| Styling | Tailwind CSS 4 utilities + colocated BEM SCSS, generated tokens |
| Content | Contentful GraphQL, GraphQL Code Generator, zod |
| i18n | next-intl with localized pathnames |
| Contact | EmailJS in an accessible dialog (dry-run outside production) |
| Analytics | GA4 + Consent Mode v2, opt-in only |
| Tests | Vitest + Testing Library, Playwright + axe |
| Hosting | Vercel |

```text
src/
├── app/[locale]/        localized pages, legal routes, errors
├── app/api/             draft mode + revalidation endpoints
├── components/          ui · layout · sections · photography · forms · consent · legal · analytics
├── config/              env, site, design tokens, consent, cookie registry
├── i18n/                routing and message loading
├── lib/                 contentful · content · analytics · consent · contact
├── content/snapshot/    last-known-good content, both locales
└── styles/              generated tokens, breakpoints, fonts
contentful/migrations/   versioned content-model migrations
e2e/                     Playwright specs + visual baselines
```

---

## 04 — Quality bar

- **Unit and component tests** cover mappers, dictionaries, form validation, consent, the cookie inventory and analytics events.
- **End-to-end tests** run in Chromium, Firefox, WebKit, Pixel 7 and iPhone 14 profiles. They cover both locales, navigation, the gallery, contact, consent and withdrawal, legal routes and errors, with axe accessibility scans.
- **Visual regression** compares both languages at 9 widths, from 320 px to 1920 px.
- **Stress tests** check for overflow with long French copy and missing optional content.
- **CI** runs formatting, lint (ESLint + Stylelint), type checking, unit tests and Chromium e2e on every push.

---

## 05 — Run it locally

```sh
nvm use                      # Node 24
npm ci
cp .env.example .env.local   # fill in values; never commit them
npm run dev                  # http://localhost:3000
```

No Contentful credentials? Use the committed snapshot:

```sh
CONTENT_SOURCE=snapshot npm run dev
```

`npm run dev` shows saved, unpublished Contentful content through the Preview API (it needs `CONTENTFUL_PREVIEW_TOKEN`). Production builds read published content only.

### Scripts

| Script | Purpose |
|---|---|
| `dev`, `build`, `start` | Next.js |
| `lint`, `typecheck`, `format`, `format:check` | ESLint + Stylelint, `tsc --noEmit`, Prettier |
| `test` | Vitest unit and component tests |
| `e2e` | Playwright (builds and starts its own server on `E2E_PORT`, default 3100, with snapshot content) |
| `e2e:visual`, `e2e:stress` | Screenshot baselines at 9 widths (macOS); overflow checks with long French / missing optional content |
| `tokens` | Regenerate `src/styles/tokens.css` and `_breakpoints.scss` after editing design tokens |
| `codegen` | Regenerate GraphQL types from the live Contentful schema (after every content-model migration) |
| `cf:migrate`, `cf:seed`, `cf:import-photos` | Contentful content model, initial content, one-time Unsplash import |
| `content:snapshot` | Refresh `src/content/snapshot/` from published content (writes nothing unless both locales validate) |

<details>
<summary><strong>Environment variables</strong></summary>

See `.env.example`. Server secrets never reach the client bundle. `NEXT_PUBLIC_*` values are inlined at build time, so changing one requires a new deployment.

| Variable | Scope | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | all | Canonical origin, e.g. `https://www.gen-migneron.com` |
| `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT` | server | Environment defaults to `master` |
| `CONTENTFUL_DELIVERY_TOKEN`, `CONTENTFUL_PREVIEW_TOKEN` | server | Published and draft content |
| `CONTENTFUL_PREVIEW_SECRET`, `CONTENTFUL_REVALIDATION_SECRET` | server | `openssl rand -hex 32` each |
| `CONTENTFUL_MANAGEMENT_TOKEN`, `UNSPLASH_CLIENT_ID` | local only | Scripts; never set in Vercel |
| `CONTENT_SOURCE` | server | `contentful` (default) or `snapshot` |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `…_TEMPLATE_ID`, `…_PUBLIC_KEY` | client | Real sends only in production unless `NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION=true` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_ENABLE_ANALYTICS` | client | Analytics runs only when enabled, configured, in production, and after consent. Without them, no cookie banner is shown because there is nothing optional to consent to. |

</details>

<details>
<summary><strong>Content, preview and revalidation</strong></summary>

- Locales: Contentful `en-US` (default, holds the Canadian English copy) and `fr-CA` (no fallback). The site maps them to `en` and `fr`.
- Every page reads published content with tagged caching. If Contentful fails or returns incomplete content, the site serves the committed snapshot instead.
- Draft Mode: Contentful preview URL `{SITE_URL}/api/draft?secret={CONTENTFUL_PREVIEW_SECRET}&locale=en&path=/` (`path` can be `/privacy-policy` or `/cookie-policy`). Leave with `/api/draft/disable`.
- Revalidation webhook: `POST {SITE_URL}/api/revalidate` with header `x-revalidation-secret`, on Entry and Asset publish, unpublish and delete. Pages update without a redeploy.
- Content-model changes: add `contentful/migrations/NNNN-description.cjs` (never edit an applied one), run `npm run cf:migrate`, then `npm run codegen`.

</details>

<details>
<summary><strong>Privacy maintenance</strong></summary>

- `src/config/cookies.ts` registers every cookie and storage item. The bilingual inventory on the cookie policy is generated from it.
- Consent and policy versions live in `src/config/consent.ts`. Only material changes to purposes, collection or providers bump the consent version and prompt visitors again.
- For any feature or dependency change, follow the maintenance rule in `CLAUDE.md` §9: update the registry and controls, and both policies in both languages.
- Before consent, the site makes no analytics requests and sets no analytics storage (covered by `e2e/privacy.spec.ts`).

</details>

<details>
<summary><strong>Deployment and rollback</strong></summary>

- Vercel builds `master` for production and other branches as protected previews. Previews are always `noindex`, with analytics and real email sends off. Verify a preview before merging.
- Production needs Node 24.x (`engines`) and every variable above except the local-only ones. Vercel's "Automatically expose System Environment Variables" setting must be on. Without `VERCEL_ENV`, production is de-indexed and the contact form dry-runs.
- Merge with `git merge --no-ff` so each release is one revertible merge commit.
- Rollback: use Vercel Instant Rollback to the previous production deployment, then `git revert -m 1 <merge commit>` on `master`.

</details>

---

<p align="center">
  <sub>Designed and built in Montréal · Photographs © Genevieve Perron Migneron</sub>
</p>
