# My Portfolio

Build a bilingual, mobile-first portfolio for software engineering, team leadership and photography. Use the supplied `index.webp` desktop mockup as the visual reference. Preserve the existing EmailJS configuration and Google Analytics measurement ID. Host the site on Vercel.

## Choose the session mode

- **First session** — Start in Plan Mode and follow section 1.
- **Resume development** — Follow section 2. Continue the approved roadmap without repeating initial planning or asking for approval already given.
- **Checkpoint and stop** — Follow the stop procedure in section 2, then end the session. Never start another task during shutdown.

## 1. Start in Plan Mode

**The first deliverable is a plan. Wait for approval before editing files, installing dependencies, creating branches or worktrees, modifying Contentful or deploying.** Read-only repository inspection is encouraged. If the mockup is missing, flag it before making visual decisions.

Read this file in full. Audit the repository, existing integrations, content, routes, assets, package manager, configuration and tests. Identify what to preserve and any migration risks. Never print credentials. For subsequent work, follow the session protocol below and plan significant changes before implementation.

Return a plan covering every section of this specification. Include the following items.

1. Summarize the current implementation, recommended architecture, compatible dependency versions and migration order. Explain any proposed simplifications.
2. Extract design tokens, propose fonts and describe mobile, tablet and desktop layouts. Map the mockup to reusable components and identify the contact interaction.
3. Diagram Contentful relationships, migrations, translation loading, routing, fallback behaviour, preview and revalidation.
4. Describe image delivery, EmailJS, analytics, consent, legal policy maintenance, accessibility, SEO, testing, Vercel environments, deployment, rollback and costs.
5. Provide milestones, a dependency graph, the critical path, parallel workstreams, shared contracts, file ownership and merge checkpoints.
6. Give each task a stable `PORT-XXX` ID, objective, priority, complexity, dependencies, affected modules, acceptance criteria, verification steps, parallelization eligibility, owner, branch and proposed worktree.
7. Propose initial contents for all six tracking files. List risks, assumptions, blockers and decisions requiring owner input.

After approval, initialize the tracking files before feature work. Stay within approved scope. Preserve existing work, avoid unrelated refactors and report outstanding configuration honestly.

## 2. Persistent project state

Use the live NOW snapshot together with the append-only ledger. A new session must be able to resume from the repository without prior chat history.

| File under `docs/project/` | Contents |
|---|---|
| `NOW.md` | UTC update time, phase, objective, active tasks, owners, branches, worktree paths, dependencies, recent completions, blockers, decisions needed, known issues, verification results and next actions |
| `HANDOFF.md` | Latest restart instructions, interrupted work, exact next steps and verification commands for a fresh session |
| `LEDGER.md` | Chronological history of meaningful milestones, corrections and discoveries |
| `ROADMAP.md` | Approved phases, milestones, dependencies, acceptance criteria, parallel opportunities, integration and deployment checkpoints |
| `DECISIONS.md` | Decision, context, alternatives, rationale, consequences and status |
| `BACKLOG.md` | Prioritized future features, deferred requirements, issues, technical debt, performance and accessibility improvements |

### Approval and task boundaries

After approval, persist the agreed plan in ROADMAP, including approval date, scope, acceptance criteria and release permissions. Record the coordinator branch and tracking file location in NOW. Split work into small, independently verifiable tasks. Use pending, active, blocked, ready for integration and verified states. A checkpoint commit alone does not establish completion.

### Session protocol

- At startup, read `CLAUDE.md`, NOW, HANDOFF, relevant recent ledger entries, roadmap and decisions. Inspect Git status, branches and worktrees. Reconcile discrepancies before selecting the next task.
- Update NOW as work starts, changes status or finishes, before context transitions and at session end. Keep it concise. Move historical detail to the ledger.
- Append ledger entries after meaningful milestones. Record UTC timestamp, task ID, phase, summary, modules, decisions, dependency changes, Contentful and translation changes, privacy impact, tests and actual results, branch, available commit reference and follow-ups. Append corrections separately.
- Before handoff, verify work, update tracking files, report active worktrees and summarize what remains. Never invent commits, deployments or passing checks. Distinguish unverified work from completed work.

### Automatic checkpoints

Checkpoint at each task completion, worktree integration, significant decision and phase change. Checkpoint before major refactors or context compaction when possible. During extended work, aim for a checkpoint about every 30 minutes at a safe boundary. This is a best-effort cadence while active. Unexpected exits can skip shutdown steps.

- Save changes to disk. Update NOW and refresh HANDOFF with the next executable step, even for partial work. Append meaningful progress to the ledger.
- Ask each worker to persist progress at safe boundaries and report its branch, HEAD, changed paths, checks and next step. Never rely on live agents or chat history surviving.
- Make small, focused commits for verified tasks. When useful, checkpoint unfinished work on its feature branch with a clearly marked WIP commit. Inspect staged changes and include only intended project files. Exclude secrets, environment files and unrelated user work.
- Commit tracking updates on the coordinator branch. Record implementation commit IDs in the tracking update. Push branches only when authorized. State which work remains local, including untracked files. Local checkpoints require access to the same checkout unless transferred.

### Checkpoint and stop

1. Stop scheduling tasks. Bring workers to a safe pause, gather their reports and preserve every unfinished worktree. Mark unreachable workers as unverified.
2. Inspect status, staged and unstaged changes, untracked files and branch heads in every active worktree. Run relevant checks where feasible. Record failures, skipped checks and reasons.
3. Save a checkpoint as above. Update ROADMAP, DECISIONS and BACKLOG as needed. Refresh HANDOFF using the template below. Keep NOW current and the ledger append-only.
4. Recheck the saved paths, commits and restart instructions against Git. Report what was saved, what is still local or unverified and the next task. Stop.

### HANDOFF.md template

Keep a single current handoff in `docs/project/HANDOFF.md`. Replace stale instructions at each checkpoint. Use actual project commands and paths, never secret values.

```markdown
# Session handoff

- Checkpoint time (UTC) and approved roadmap milestone
- Coordinator branch and last verified implementation commit
- Completed this session and evidence
- Partial tasks, exact files, remaining steps and acceptance criteria

| Task | Branch | Worktree | HEAD | Uncommitted paths | Local or pushed | Next step |
|---|---|---|---|---|---|---|

## Verification
List working directory, command, result and outstanding failures or skipped checks.

## Blockers and decisions
List dependencies, missing access, pending approvals and external changes already made.

## Resume here
Give the first task ID, working directory, exact commands and expected result.
Identify independent tasks that can safely resume in parallel.
```

### Resume development or recover after interruption

1. Start from the coordinator checkout. Read the tracking files and relevant ledger entries. Use read-only Git inspection first.

```sh
git status --short --branch
git branch -vv
git worktree list --porcelain
git log -5 --oneline
```

2. In each active worktree, inspect HEAD, status, untracked files, `git diff --stat` and `git diff --cached --stat`. Compare with NOW and HANDOFF. Reuse existing branches and worktrees. Preserve unexpected changes. Never reset, clean, prune or overwrite work to match an old snapshot.
3. If HANDOFF is stale or missing, reconstruct progress from actual files, history, tests, NOW and the ledger. Verify external CMS or deployment state before repeating side effects. Record discrepancies. Recheck uncertain results.
4. Resume the first unfinished, unblocked task in the approved plan. Reassign independent work as needed. Preserve completed work and approved architecture. Seek clarification only for unresolved decisions, conflicting edits, missing authorization or scope changes. If approval cannot be established, stay in Plan Mode.

## 3. Git worktrees and parallel agents

Plan independent tasks concurrently when practical. Establish interfaces, data contracts, tokens and shared configuration before dependent work begins. Keep the main branch deployable.

- Use branches such as `feature/PORT-006-photography`. Use `fix/`, `refactor/`, `test/` or `docs/` as appropriate.
- Give each independent workstream a dedicated branch and sibling worktree such as `../portfolio-worktrees/PORT-006-photography`. Record scope, owner, dependencies, acceptance criteria and integration target.
- The coordinator owns task allocation, shared contracts, integration, NOW and the ledger. Assign a single writer for each shared file, including manifests, lockfiles, generated types, root layouts, tokens, translations, cookie registry, environment and tooling configuration.
- Each agent reads this file and relevant state, works within its assigned worktree, verifies its changes and reports changed files, results, blockers and integration needs. Agents send progress to the coordinator and leave central tracking edits to them.
- Avoid parallel edits to the same files, unresolved dependencies, unnecessary worktrees and uncoordinated package installations. If parallel execution is unavailable, follow the same dependency order sequentially.
- Review each diff and its checks. Integrate in dependency order, resolve conflicts deliberately and rerun checks on the combined application. Update tracking records. Clean up only verified, safely integrated worktrees and obsolete branches. Preserve uncommitted work.

| Phase | Suggested execution |
|---|---|
| Foundation | Audit, tracking, dependencies, shared contracts, tooling, Vercel and testing setup in sequence |
| Infrastructure | Parallelize tokens, CMS, i18n, consent and CI once contracts permit |
| Components | Split UI, navigation, footer, gallery, forms and consent controls by ownership |
| Features | Parallelize hero, engineering, photography, contact, legal pages and SEO where independent |
| Integration | Assemble homepage, connect CMS, validate locales and consent, check preview |
| QA | Parallel accessibility, performance, privacy, visual, localization, SEO and code reviews |
| Release | Final build, configuration review, approved deployment and smoke tests |

### Model roles

- **Sonnet executes.** The coordinator session and every worker run on Sonnet: implementation, tests, commits, tracking updates and any fallback the approved roadmap already decides.
- **Opus decides and reviews.** Use Opus for planning, for every decision the approved roadmap does not settle (contracts, scope, architecture, design or visual acceptance, privacy and legal wording, an unexplained failing check) and for review gates at each integration and before release. Reviews are read-only; blocking findings return to Sonnet as fix tasks.
- **Return to Sonnet.** Record each Opus decision in DECISIONS and each review in the ledger, then continue on Sonnet. Never let Sonnet approve its own gate. If Opus is unavailable, mark the decision or gate blocked in NOW and pause dependent tasks.
- **Claude Code:** start with `claude --model opusplan` (Opus in Plan Mode, Sonnet otherwise); decisions happen in Plan Mode; reviews use the `opus-reviewer` agent and work uses the `port-worker` agent from `.claude/agents/`.
- **omp:** start with `omp --model sonnet --plan opus --slow opus --smol sonnet`; decisions happen in plan mode; reviews use the `reviewer` agent (slow role) and work uses `task` agents. If plan mode does not switch to Opus, use `/model opus` for the decision and `/model sonnet` afterwards.

## 4. Stack and architecture

- Latest stable Next.js App Router, compatible stable React, strict TypeScript, Tailwind CSS and SCSS. Use ESLint and Prettier.
- Contentful GraphQL with GraphQL Code Generator, next-intl, EmailJS and Google Analytics 4.
- Vitest, React Testing Library, Playwright and axe for verification.
- Default to Server Components. Keep interactive client boundaries small. Prefer static rendering and targeted revalidation. Separate data fetching, mapping and presentation.
- Use typed props, semantic HTML, absolute import aliases and centralized configuration. Avoid `any`, duplicated logic, unused dependencies, arbitrary abstractions and placeholder implementations.
- Organize localized pages under `src/app/[locale]/`, protected endpoints under `src/app/api/`, and components under `src/components/{layout,sections,photography,forms,consent,legal,ui}/`.
- Group integrations in `src/lib/`, localization in `src/i18n/`, configuration in `src/config/` and shared styles in `src/styles/`. Colocate component SCSS and tests. Add separate types and barrel files only where helpful.
- Keep migrations in `contentful/migrations/`. Maintain a README and focused docs for architecture, design system, Contentful, internationalization, privacy and deployment. Document setup, scripts, environment variables, previews and rollback.

## 5. Visual design and responsive behaviour

Match the editorial composition of `index.webp`. Use warm off-white, near-black text, burnt-orange italic emphasis, expressive serif display type, clean sans-serif copy, small monospaced metadata, thin rules, pill buttons and generous whitespace. Preserve asymmetry and let photographs carry the page. Avoid generic cards, gradients, heavy shadows and decorative animation.

Start with a single-column mobile layout. Progressively enhance with min-width queries, fluid typography, CSS Grid and Flexbox. Choose breakpoints from content needs. Avoid fixed content heights, horizontal overflow, forced headline breaks and hover-only actions. Allow comfortable touch targets, zoom and longer French copy.

### Design system

- Centralize colour and state palettes, font families, scales, weights, line heights, tracking, spacing, margins, reading widths, containers, columns, gutters, breakpoints, borders, radii, shadows, aspect ratios, opacity, motion and stacking layers.
- Share runtime tokens through CSS custom properties. Keep breakpoint definitions synchronized at build time. Use Tailwind for utilities, layout and responsive alignment. Use colocated SCSS for editorial composition, selectors, pseudo-elements and interactions. Keep the processing pipelines compatible.
- Use BEM for custom classes such as `.hero__heading` and `.photograph--portrait`. Avoid excessive nesting, styling by ID, duplicate declarations, unnecessary arbitrary values and `!important`.

## 6. Components mapped to the mockup

Build reusable components where responsibilities justify them. Keep one-off composition inside its section.

| Area | Components and behaviour |
|---|---|
| Header | SiteLogo, Navigation, MobileNavigation, LanguageSwitcher and SkipLink. Show a typographic name, Engineering, Photography, Contact and EN/FR. Use compact mobile controls and horizontal desktop navigation. |
| Layout | Container, Section, SectionIndex and SectionDivider. Preserve numbered sections, thin rules and offset desktop columns. |
| Shared UI | Button, Link, TextLink, Icon, Heading, DisplayText, Eyebrow, RichText, ResponsiveImage, SocialLinks and accessible Dialog where needed. |
| HeroSection | Location and coordinates, large introduction with localized inline italic emphasis, professional bio, localized resume download, photography anchor and FeaturedPhotograph with caption and metadata. Stack on mobile and use two columns on desktop. |
| EngineeringSection | Section heading, editorial introduction and semantic DetailList with reorderable DetailItem rows. Support role, employer, location, languages, technology stack and GitHub. Allow text, links and multiple values. |
| PhotographySection | Heading, introduction, Unsplash and Instagram links, PhotographyGallery, Photograph and ImageCaption. |
| ContactSection | Oversized greeting with italic accent, supporting copy and contact action. Propose an accessible dialog, expandable form or dedicated route in the plan. |
| ContactForm | FormField, TextInput, TextArea, FormError, FormFeedback and SubmitButton with localized pending, success and failure states. |
| Footer | Dynamic year, owner name, GitHub, Instagram, Unsplash, LinkedIn, both legal pages and cookie preferences. Wrap or stack links on mobile. |
| Privacy | CookieBanner, CookiePreferences, CookieCategory, ConsentProvider, ConsentToggle, CookieInventory and LegalPage. |

### Photography gallery

Reproduce the alternating wide and narrow images, staggered alignment, varied ratios and intentional whitespace. Use a readable single-column or restrained staggered mobile layout. Preserve meaningful DOM order, including when editors add, remove or reorder photos.

Use validated CMS layout variants instead of raw CSS or position-only selectors. Support portrait, landscape and square assets. Preserve original framing unless an editor selects cropping. Reserve dimensions and use semantic figures with captions showing index, title, location and year where available.

Support localized titles, alt text and descriptions, location, year, display order, orientation, layout variant, optional focal point, external URL, licensing and featured status.

## 7. Contentful and bilingual UI

**All visitor-facing copy comes from Contentful in Canadian English and Quebec French.** This covers headings, navigation, CTAs, captions, accessible names, image alternatives, forms, validation, loading and error states, 404s, legal content, consent controls, footer and SEO. No hardcoded UI strings in components.

| Page | English (en-CA) | French (fr-CA) |
|---|---|---|
| Home | `/en` | `/fr` |
| Privacy | `/en/privacy-policy` | `/fr/politique-de-confidentialite` |
| Cookies | `/en/cookie-policy` | `/fr/politique-de-temoins` |

- Contentful locale codes are `en-US` (space default, holds the Canadian English copy) and `fr-CA` (no fallback). The site only distinguishes `en` and `fr`; `src/config/site.ts` maps app locales to Contentful codes.
- Use next-intl with localized routes. Preserve the current page and section on language change. Respect explicit selection. Set HTML language, locale-aware formatting, canonical URLs and alternate language links. Keep both versions indexable.
- Use localized fields and Rich Text for editorial copy, links and inline emphasis. Support localized resumes and media. Never assume accented words occupy the same position in both languages.
- Store shared labels in a dedicated localized Contentful JSON dictionary loaded as translations. Avoid individual entries or content types for each label. Namespace keys such as `common.close`, `navigation.openMenu`, `contact.submit`, `validation.invalidEmail`, `cookies.rejectAll` and `accessibility.externalLink`.
- Validate schema and key parity in CI. Type keys where practical. Use interpolation and pluralization. Cache dictionaries server-side. Handle CMS outages with a validated last-known-good localized snapshot where available. Never expose raw keys. Fail closed for optional consent when copy is unavailable.
- Audit existing models first. Consider site settings, navigation, homepage, hero, engineering, professional details, photography, photograph, contact, social links, CTA, legal page, SEO and translations. Consolidate where helpful. Keep technical enforcement and styling in code.
- Centralize GraphQL queries, fragments, generated types and mappers. Keep private tokens server-side. Handle missing references. Version and document migrations. Support protected Draft Mode and authenticated, locale-aware revalidation.

## 8. EmailJS and analytics

Preserve the existing EmailJS service ID, template ID, public key, template parameters and recipient configuration. Validate input, prevent duplicate sends, provide accessible feedback and minimize data collection. Avoid logging messages or personal data. Assess spam protection for privacy impact. The form must work after analytics rejection.

Reuse the existing GA4 measurement ID through environment configuration. Implement basic Google Consent Mode v2 with optional purposes denied by default. Load no GA scripts and send no analytics requests or cookieless pings before opt-in. Stop tracking on withdrawal. Disable production analytics in development and previews.

Centralize typed events and prevent duplicate App Router page views. Consider resume downloads, photography navigation, interactive photos, social and outbound links, contact opening, submission, error and language changes. Exclude form values, names, email addresses and raw errors.

## 9. Consent and ongoing legal maintenance

Build an accessible bilingual banner with equally prominent accept and reject actions, granular preferences and legal links. Show it when a decision is required. Persist preferences, support expiration and versioning, and allow changes from the footer. Enable strictly necessary storage only by default. Show functional, analytics and marketing categories only when used. Block optional technologies until consent and clean up applicable storage on withdrawal.

### Permanent rule for every feature, dependency change and removal

1. Inspect documentation and runtime behaviour for cookies, local and session storage, IndexedDB, identifiers, pixels, embeds, analytics, external requests and personal data transfers.
2. Update the typed registry in `src/config/cookies.ts`. Track ID, name or pattern, provider, category, storage type, purpose translation key, duration, domain, consent requirement, third-party status and documentation URL where available.
3. Generate the bilingual cookie inventory from that registry. Keep human-readable purposes and durations localized. Update category controls, blocking and cleanup. Remove obsolete entries and disclosures.
4. **Update the Cookie Policy in both languages whenever actual practices change.** Update the Privacy Policy when collection, processing or sharing changes. Review effective and revision dates.
5. Track consent and policy versions separately in `src/config/consent.ts`. Assess renewed consent for material changes to purposes, collection or providers. Avoid resetting choices for routine copy edits.
6. Test before consent, rejection, granular opt-in, reload and withdrawal. Inspect network and storage. Flag unregistered technologies. Verify both inventories and record findings in the ledger.
7. If CMS access is unavailable, deliver exact bilingual edits or a migration and flag publication as outstanding. Keep affected features pending until disclosures and controls are verified.

### Legal pages

Use localized Contentful pages with readable typography, accessible tables and accurate revision dates. Review applicability of Quebec Law 25 and Canadian privacy legislation including PIPEDA. Verify current requirements and actual provider behaviour. Flag owner or legal review needs. Never invent retention periods, contact details or compliance claims.

- **Privacy Policy** covers ownership, privacy contact, personal information, methods, purposes, consent, EmailJS, analytics, CMS, hosting, providers, cross-border transfers, retention, safeguards, rights, access, correction, deletion requests and withdrawal.
- **Cookie Policy** explains cookies and related storage, categories, providers, names, purposes, lifespans, third parties, browser controls and withdrawal. Include the generated inventory and a working preferences action.

## 10. Vercel hosting and release

Use native Next.js deployment, static rendering where practical, incremental regeneration and targeted cache invalidation. Use functions only when required. Avoid persistent local filesystem dependencies and unnecessary infrastructure.

| Environment | Behaviour |
|---|---|
| Development | Local configuration, analytics off and safe test submissions |
| Preview | Branch and integration QA, protected previews as appropriate, no indexing, no production analytics or unintended email, isolated data and optional protected Draft Mode |
| Production | Public domain, published content, approved integrations, consent enforcement and production metadata |

Maintain a validated `.env.example` without values. Reuse existing names where appropriate and avoid duplicating Vercel-provided settings.

```dotenv
NEXT_PUBLIC_SITE_URL=
CONTENTFUL_SPACE_ID=
CONTENTFUL_ENVIRONMENT=
CONTENTFUL_DELIVERY_TOKEN=
CONTENTFUL_PREVIEW_TOKEN=
CONTENTFUL_PREVIEW_SECRET=
CONTENTFUL_REVALIDATION_SECRET=
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_ENABLE_ANALYTICS=false
```

- Scope configuration per environment. Keep secrets out of client bundles, logs and Git. Validate input and webhook payloads, protect preview endpoints, avoid unsafe HTML and configure compatible security headers and CSP.
- Handle Contentful publication, unpublication and deletion. Revalidate affected locales, routes, shared content, translations and legal pages. Handle failures and test updates without manual redeployment.
- Compare Next.js image optimization and Contentful image delivery with a custom loader. Avoid redundant transformations. Estimate bandwidth, image variants, function calls, builds, previews, cache usage and CMS costs. Confirm plan suitability and flag paid upgrades.
- Leave Vercel Web Analytics, Speed Insights and extra monitoring disabled unless justified and reviewed for privacy.
- Before release, verify preview behaviour, production domain, environment, published locales, webhooks, analytics consent, form delivery, policies, headers, sitemap and robots. Follow the approved release workflow, document rollback and smoke-test the deployed site.

## 11. Quality and acceptance

Target WCAG 2.2 AA. Use semantic landmarks, logical headings, skip links, keyboard operation, focus visibility and restoration, accessible form feedback, localized alt text and reduced motion. Check contrast and legibility of small metadata, screen reader output and browser zoom.

Use localized Next.js metadata, canonical and hreflang links, Open Graph and social cards, multilingual sitemap, robots, favicons and localized errors. Use accurate Person, ProfilePage and ImageObject structured data where applicable.

Use responsive image sizes, reserve dimensions, prioritize the actual LCP image and lazy-load below the fold. Optimize fonts, caching, bundles and third-party scripts. Target Lighthouse performance ≥95 and accessibility, best practices and SEO at 100. Target LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Report measured results separately from goals.

- Unit and integration tests cover components, mappers, dictionaries, form validation, consent, cookie inventory and tracking.
- End-to-end tests cover both locales, navigation, anchor preservation, resume downloads, gallery, contact, consent, withdrawal, legal routes and errors.
- Compare screenshots in both languages at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px. Include long translations and missing optional content.
- Check Chrome, Firefox, Safari, Edge, iOS Safari and Android Chrome. Distinguish emulation from real-device checks.

### Definition of done

- [ ] Approved scope, visual reference and mobile-first behaviour verified.
- [ ] Reusable components, tokens, BEM and strict types respected.
- [ ] Contentful changes, migrations and bilingual translations verified. No hardcoded UI copy.
- [ ] Accessibility, SEO, performance and privacy impact reviewed.
- [ ] Registry, consent, cleanup and both policies updated and verified where applicable.
- [ ] Relevant tests, lint, type checking and production build pass on integrated code.
- [ ] Vercel compatibility and relevant preview checks verified.
- [ ] Documentation, NOW, ledger and roadmap reflect actual results, remaining blockers and next steps.
