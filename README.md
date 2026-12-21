# gen-migneron.com

Bilingual (Canadian English / Quebec French) portfolio for software engineering, team leadership and photography. Next.js App Router on Vercel, content in Contentful, contact through EmailJS, Google Analytics only after opt-in.

| Area | Choice |
|---|---|
| Runtime | Node 24 (`.nvmrc`), npm |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4 utilities + colocated BEM SCSS; tokens generated from `src/config/design-tokens.ts` |
| Content | Contentful GraphQL (typed with GraphQL Code Generator), zod-validated domain model, committed last-known-good snapshot |
| i18n | next-intl, routes `/en/…` and `/fr/…` with localized legal slugs |
| Tests | Vitest + Testing Library, Playwright (+ axe) |

## Setup

```sh
nvm use            # Node 24
npm ci
cp .env.example .env.local   # fill in values; never commit them
npm run dev        # http://localhost:3000
```

`npm run dev` reads saved, unpublished Contentful content (Preview API, needs `CONTENTFUL_PREVIEW_TOKEN`); production builds (`npm run build && npm start`, Vercel) read published content only.

Without Contentful credentials, run on the committed snapshot: `CONTENT_SOURCE=snapshot npm run dev`.

## Scripts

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

## Environment variables

See `.env.example`. Server secrets never reach the client bundle.

| Variable | Scope | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | all | Canonical origin, e.g. `https://www.gen-migneron.com` |
| `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT` | server | Environment defaults to `master` |
| `CONTENTFUL_DELIVERY_TOKEN`, `CONTENTFUL_PREVIEW_TOKEN` | server | Published and draft content |
| `CONTENTFUL_PREVIEW_SECRET`, `CONTENTFUL_REVALIDATION_SECRET` | server | `openssl rand -hex 32` each |
| `CONTENTFUL_MANAGEMENT_TOKEN`, `UNSPLASH_CLIENT_ID` | local only | Scripts; never set in Vercel |
| `CONTENT_SOURCE` | server | `contentful` (default) or `snapshot` |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `…_TEMPLATE_ID`, `…_PUBLIC_KEY` | client | Real sends only in production unless `NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION=true` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_ENABLE_ANALYTICS` | client | Analytics runs only when enabled, configured, in production, and after consent |

## Content and preview

- Locales: Contentful `en-US` (default, holds the Canadian English copy) and `fr-CA` (no fallback). The site maps them to `en`/`fr`.
- Every page reads published content with tagged caching. If Contentful fails or returns incomplete content, the site serves the committed snapshot instead.
- Draft Mode: Contentful preview URL `{SITE_URL}/api/draft?secret={CONTENTFUL_PREVIEW_SECRET}&locale=en&path=/` (`path` can be `/privacy-policy` or `/cookie-policy`). Leave with `/api/draft/disable`.
- Revalidation webhook: `POST {SITE_URL}/api/revalidate` with header `x-revalidation-secret`, on Entry and Asset publish, unpublish and delete. Pages update without a redeploy.
- Content-model changes: add `contentful/migrations/NNNN-description.cjs` (never edit an applied one), run `npm run cf:migrate`, then `npm run codegen`.

## Privacy

- The registry of every cookie and storage item is `src/config/cookies.ts`; the bilingual inventory on the cookie policy is generated from it.
- Consent and policy versions live in `src/config/consent.ts`.
- For any feature or dependency change, follow the maintenance rule in `CLAUDE.md` §9: update the registry and controls, and both policies in both languages.
- Before consent, the site makes no analytics requests and sets no analytics storage (covered by `e2e/privacy.spec.ts`).

## Deployment and rollback

- Vercel builds `master` → production; other branches → protected previews (always `noindex`; analytics and real email sends off). Verify a preview before merging.
- Production needs Node 24.x (`engines`), every variable above except the local-only ones, and Vercel's “Automatically expose System Environment Variables” (without `VERCEL_ENV` production is de-indexed and the contact form dry-runs).
- Merge with `git merge --no-ff feature-new` so the release is one revertible merge commit.
- Rollback: Vercel Instant Rollback to the previous production deployment; then `git revert -m 1 <merge commit>` on `master`.
