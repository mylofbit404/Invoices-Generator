# Invoices Generator - Build Plan

A lightweight, fast, SEO + GEO optimized invoice generator website. Bilingual
(English + Indonesian), light + dark, mobile + desktop, fully client-side with no
backend, deployable to Vercel free tier or any static host / low-spec VPS / any
machine. The site cannot "die when no one visits" because nothing runs server
side.

No emojis. No em dashes. No fabricated claims. No vulnerabilities. Pinned stable
versions. All markdown lives in `Docs/` except root `README.md`.

---

## 1. Vercel Agent Skills applied

All setups in `vercel-agent-skills/` were read and applied. Source folder is
vendored at `vercel-agent-skills/`, excluded from builds and git.

| Skill | Applied |
|-------|---------|
| `deploy-to-vercel` | Static output `out/`; `vercel.json` `framework: nextjs`, `buildCommand`, `outputDirectory=".next"`; Next `output:export` still emits `out/`; Vercel reads `.next/routes-manifest.json`; `out/` for any-server, `installCommand: npm ci`, security headers, `/` -> `/en` redirect; always preview deploy; never push without approval; no token on command line; nothing deployed by the agent. |
| `vercel-cli-with-tokens` | Token via env `VERCEL_TOKEN`, never `--token`; no secrets in repo; `.gitignore` blocks `.env*`; no deploy performed. |
| `vercel-optimize` | Observability-first; this is a greenfield static site with no traffic and no linked project, so metric-backed route auditing is not applicable; instead the design minimizes Function Invocations (0 server functions), Build Minutes (tiny static build), Fast Data Transfer (tiny payloads, no external requests), and edge requests; `output: export` removes runtime; no caching headers needed for static + immutable `_next/static`. Astro/Next supported note acknowledged; Next.js chosen. |
| `vercel-react-best-practices` | Eliminating waterfalls (no fetching); bundle size (no barrel imports, dynamic `import()` for pdf-lib + docx, deferred heavy code, no third-party JS on first paint); no server shared state; derived state during render; minimal state; functional updates; lazy init; narrow deps; explicit conditional rendering (no `value &&` on numbers); reduced-motion; no layout thrashing; hoisted `Intl` formatters; versioned localStorage; `content-visibility` ready; `defer/async` scripts; no `outline-none`; `:focus-visible`; tabular numerals. React Compiler not required. |
| `vercel-composition-patterns` | Compound-ish, explicit variants; no boolean prop proliferation (`ModeRadio`, `Field`, `PartyFields`); state isolated; children over render props; no components defined inside components; stable props. |
| `vercel-react-view-transitions` | Native `<ViewTransition>` React 19.3 + Next 16; no flag; directional `nav-forward`/`nav-back` route slides; page enter/exit; shared-element morph; same-route crossfade; list identity; `slide-up`/`slide-down`; `fade-in`/`fade-out`; persistent anchored `site-header`; `pointer-events:none`; reduced-motion; `transitionTypes` on `next/link`; no flicker. |
| `vercel-react-native-skills` | Native mobile app skills; N/A for a web responsive site. The mobile version is responsive web, not React Native. Applied the transferable principles: minimal state, derive don't store, stable references, no falsy `&&`, gap spacing, transform/opacity-only animation, safe-area insets, touch targets >= 44px, compound components. |
| `web-design-guidelines` | Full Web Interface Guidelines checklist applied (accessibility, focus, forms, animation, typography, content, images, performance, navigation, touch, safe areas, dark mode, i18n, hydration, hover, copy, anti-patterns). `Intl` formatting; `translate="no"` on brand; semantic HTML; `<button>` vs `<a>`; `aria-label`; `alt`; `scroll-margin-top`; `touch-action`; `overscroll`; no `user-scalable=no`; no `transition: all`; explicit sizes. |
| `writing-guidelines` | Clear, active-voice, second-person copy; answer-first; specific labels; `...`; curly quotes in prose; no em dash (R-02); consistent terminology. |

Cross-cutting anti-slop rules applied: no emojis, no em dash, no fabricated
numbers/testimonials/assets, real behavior on every control, empty + loading +
error states, WCAG AA, keyboard, light + dark, product-specific FAQ, no generic
AI buzzwords, no fake "trusted by", no stat cards, real content, no art.

---

## 2. Tech stack recommendation

### Recommended

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 16.5.0 (App Router) | Best SEO, static export, React 19.3, View Transitions, TS, zero server output. Pairs with provided vercel-agent-skills. |
| UI | React 19.3.1 | Stable; composition; small. |
| Language | TypeScript 5.9.3 (strict) | Type safety; no `any`. |
| Rendering | `output: 'export'` static | Nothing runs at request time -> cannot die idle; no cold start; no DB; works on any static host; lowest cost. |
| Styling | Hand-written CSS custom properties | Zero dependency, tiny, full control of light/dark + print; no Tailwind payload. |
| i18n | Built-in App Router `[locale]` + typed dictionaries | No extra dep; `hreflang`; per-locale `lang`; static `/en` + `/id`. |
| PDF | `pdf-lib` 1.17.1 (dynamic import) | Pure JS, no server, no native binary, selectable text, stable; lazy-loaded only on export. |
| DOCX | `docx` 9.16.2 (dynamic import) | Pure JS OOXML, no server, stable; lazy-loaded only on export. |
| Print | CSS `@media print` + `window.print()` | No dependency; clean printable section. |
| Package manager | npm + lockfile + exact pinned versions | Reproducible; `npm ci`; `npm audit` clean. |
| Deploy | Vercel (static) or any static host / `npx serve out` / nginx / Caddy / `python3 -m http.server` | Same `out/` artifact everywhere. |

### Why this is the best fit for every constraint

- **Lightweight + fast**: no server, tiny HTML/CSS, one small client island, no
  external fonts/CDN, no analytics, no third-party JS, dynamic imports for heavy
  export libs. No runtime dependencies on the request path.
- **SEO + GEO**: server-rendered static HTML; semantic landmarks; `hreflang`;
  canonical; JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`,
  `BreadcrumbList`); `sitemap.xml`; `robots.txt` allowing AI crawlers;
  `llms.txt`; answer-first copy; product-specific FAQ; `<html lang>`; good
  `<title>`/meta; OG/Twitter; no client-only content.
- **Mobile + desktop**: responsive, mobile-first, no horizontal scroll, touch
  targets, safe-area insets, print layout. Separate mobile + desktop screenshots.
- **Never dies when idle**: nothing to keep warm; no serverless cold start; no
  database; no background worker; no cron. Static files are always served.
- **Vercel free tier**: static `output: export`, no functions, no ISR, no image
  optimization service, no middleware, no edge runtime, no secrets; within free
  limits; `vercel.json` ready.
- **Any machine / server**: `out/` is plain HTML/CSS/JS; serve from anything;
  no Node runtime needed in production; build needs only Node >= 18.18.
- **Low-spec VPS**: tiny artifact; trivial serving; cheap build; can build in CI
  and copy `out/`.
- **No vulnerabilities + stable**: minimal deps; exact versions; `npm audit`
  0 vulnerabilities; no unmaintained packages; no postinstall scripts; no
  `latest`; `npm ci`.
- **Privacy**: no backend; invoice data + images stay in the browser; no cookies
  for tracking; no analytics; optional versioned localStorage draft, clearable.
- **Light + dark**: `prefers-color-scheme` + explicit toggle; no-flash inline
  bootstrap; print forces light.
- **i18n EN + ID**: UI + invoice language; locale-aware `Intl`.
- **Offline**: after first load, works without network (no runtime fetch).

### Alternatives considered (and why not)

| Alternative | Verdict |
|-------------|---------|
| Pure hand-written static HTML + vanilla JS, no framework | Leanest possible, but manual i18n + reactive preview + accessibility; does not use provided React/Next vercel-agent-skills. |
| Astro 7 + vanilla island | Also excellent + leaner baseline JS; but provided skills are React/Next-specific; React View Transitions require React 19.3 + Next; chose Next static export to apply all skills. |
| SvelteKit static | Great + tiny; but provided vercel-agent-skills are React-focused. |
| Next.js full server / API routes + DB | Violates no-backend, idle-safe, free-tier, any-machine, no-vuln goals. Rejected. |
| React SPA (Vite, no SSR) | SEO/GEO weaker; still fine but Next static better. |
| Tailwind | Extra dependency + payload; hand CSS is smaller and gives print/dark control. Not needed. |
| html2canvas / jsPDF HTML raster PDF | Loses selectable text; heavier; less accessible. `pdf-lib` chosen. |
| Server PDF (Puppeteer / Chromium) | Heavy; needs server; not idle-safe; not any-machine; not free-tier. Rejected. |
| Paid services / CDNs / external fonts | Cost + privacy + vuln + availability. Rejected. |

---

## 3. Architecture

``
app/
  layout.tsx                 root <html lang>, head, theme-init, CSP-ready
  page.tsx                   / -> meta-refresh + vercel redirect to /en
  [locale]/
    layout.tsx               header, nav, footer, hreflang, JSON scaffolding
    page.tsx                 SEO/GEO homepage + JSON-LD + FAQ
    invoice/page.tsx         invoice app route
  not-found.tsx
components/
  invoice-generator.tsx      client app: form + preview + modes + print + export
  invoice-document.tsx       pure rendered invoice document
  theme-toggle.tsx           light/dark/system
  lang-switch.tsx            EN/ID links preserving path
lib/
  i18n.ts                    typed dictionaries EN + ID
  invoice.ts                 model + totals + Intl formatting + safe names
  image.ts                   validate + re-encode image to PNG (security)
  pdf.ts                     pdf-lib invoice PDF (dynamic import)
  docx.ts                    docx Word export (dynamic import)
  draft.ts                   versioned localStorage draft (safe, clearable)
app/globals.css              design system + light/dark + responsive + print
public/                      theme-init.js, icon.svg, robots.txt, sitemap.xml,
                             llms.txt, manifest.webmanifest
vercel.json                  Vercel static config + security headers + redirect
next.config.ts               output:export, no poweredByHeader, trailingSlash
tsconfig.json                strict
.gitignore
README.md  Docs/  (Docs/PLAN.md, Docs/*.md, Docs/screenshots/)
``

**Rendering**: every page is static. Only `invoice-generator.tsx` and the two
small controls are client components. No data fetching. No API. No server
actions. No middleware. No edge functions.

**State**: a single `Invoice` object; derived totals computed during render;
controlled inputs; functional updates; no redundant state; no effects for
derived values. Optional versioned `localStorage` draft.

**Output**: one rendered `<InvoiceDocument>` powers Docs preview + printable
section; `pdf.ts` and `docx.ts` build the same invoice for download; PDF view
embeds a generated PDF blob in an iframe. Preview is byte-for-byte the same
data; nothing diverges.

---

## 4. Pages, routes, outputs

| Route | Content |
|-------|---------|
| `/` | meta-refresh + redirect to `/en/`; Vercel `redirects` |
| `/en`, `/id` | SEO + GEO homepage: hero, features, how-it-works, privacy, languages, themes, accessibility, outputs, product-specific FAQ, footer; JSON-LD; hreflang |
| `/en/invoice`, `/id/invoice` | Invoice generator app |
| `/404`, `_not-found` | not found |

**Invoice app features**: invoice number, issue/due dates, currency (15),
invoice language (en/id), from + bill-to (name, company, email, phone, address,
tax id), unlimited line items (description, qty, unit price, computed amount,
add/remove, keyboard), tax rate, discount (amount or percent, clamped), notes,
terms, optional media image, live totals (subtotal/discount/tax/total), live
preview, output modes, result view, draft, reset.

**Optional media**: upload a logo/image (PNG, JPG, WEBP, GIF, BMP, AVIF, SVG,
other images). Validated + re-encoded to clean PNG on device. Optional alt
text. Safe to leave empty; layout does not break; no shift. Placed on the
invoice in preview, print, PDF, and DOCX. See security.

**Outputs** (requirements):
- Live preview (always).
- Result view: Docs view or PDF view (preview of the actual generated PDF).
- **Preview only**: `mode=preview-only`. No export/print controls.
- **Preview + export**: `mode=preview-export`. Download PDF + DOCX. ("docs" =
  Word `.docx`; PDF also exportable; print-to-PDF available.)
- **Preview + print**: `mode=preview-print`. Printable section + Print button.
- **Print section**: `#print-section`, print stylesheet hides chrome, forces
  light, `@page`, page-break handling; `window.print()`.
- Export = real downloads (`Blob` + object URL + safe filename); generated on
  device; revoked.
- Docs export naming: `docs` capability provided as DOCX download + Docs view.

---

## 5. Design system + UI/UX

**Design Read**: Calm, precise, document-first professional tool. Quiet ink on
paper; a single teal accent; hairline rules; tabular numerals; generous
whitespace; nothing decorative. It should feel like a well-set invoice, not a
marketing splash. Identity motif: hairline rule + tabular numerals + ledger
tick mark. Works light + dark + print. (Recorded here per antislop; no separate
DESIGN.md per "all .md in Docs except PLAN/README".)

**Dials** (antislop): ENERGY 2 (Balanced), RHYTHM 1->2 (mostly uniform grid with
section breaks), MOTION 3 (rich, purposeful, reduced-motion-safe, perf-safe; user requested richer animation).

**Palette** (2 neutral + 1 accent + semantic): ink + paper neutrals; `--accent`
teal `#0f766e` light / `#2dd4bf` dark; `--danger`, `--success`. No
blue/purple gradient. No glow. No glass spam. No background grid. `color-scheme`.
Max radius scale; shadow only as elevation on the document card. Solid fills.

**Typography**: system font stack (no external font = no FOUT/CLS/network);
clear hierarchy; `text-wrap: balance/pretty`; readable measure; `tabular-nums`
for all money; correct `<th>`/`<caption>`; sentence case + Title Case per
guidelines; `...`; curly quotes; no em dash; `translate="no"` on brand.

**Layout**: CSS grid/flex; `max-width`; mobile-first; no JS measurement; no
horizontal overflow; responsive breakpoints; safe-area insets; sticky header;
print removes chrome. Empty states for no image / no items. Loading +
`aria-live` + error states. Long-content handling (`break-word`, `min-w-0`).

**Motion** (rich but purposeful; perf + a11y first): only
`transform`/`opacity`; no `transition: all`; no CLS; no layout-thrash; no
autoplay; no perpetual loops; `prefers-reduced-motion` disables all;
interruptible; short-to-moderate durations (`--duration-exit/enter/move`).
**View Transitions** (React 19.3 + Next 16, native, no flag, no third-party):
directional nav-forward/nav-back route slides via `next/link transitionTypes`;
page `<ViewTransition enter/exit>`; shared-element morph; same-route crossfade
(`key` + `name` + `share`, `default="none"`, explicit `share`); list identity
(keyed `<ViewTransition>` + `startTransition`); fade-in/fade-out; `slide-up`/
`slide-down`; `morph`; persistent anchored `site-header`
(`viewTransitionName`, no animation); `::view-transition pointer-events:none`;
reduced-motion kills view-transition durations; graceful fallback. **Scroll
reveal**: `<Reveal>` client component; SSR visible; `IntersectionObserver`;
`.reveal`, `.is-armed`, `.is-visible`; transform+opacity transition; no JS
fallback; no CLS; print + reduced-motion safe; disabled in print; staggered
simple delays. **Micro-interactions**: button hover/active
(transform + color, no `all`), card hover lift, brand mark micro-rotate, segment/
theme/lang transitions, media `pop`, accordion `+`/`-`, visible focus, color
scheme transition; reduced-motion aware. **Print**: animations disabled.
**Line items / totals / views / media** animate via `startTransition` +
`<ViewTransition>`; live typing stays instant. No em dash/emoji.

**Accessibility** (WCAG AA): semantic HTML; one `<h1>`; hierarchical headings;
landmarks; skip link; labelled controls; `<button>` vs `<a>`; keyboard; visible
`:focus-visible`; no focus trap removal; `aria-*` where needed; `aria-live` for
async; `alt`; decorative `aria-hidden`; contrast >= 4.5; not color-only;
`touch-action: manipulation`; targets >= 44px; `prefers-reduced-motion`;
`lang`; `dir` safe; no `user-scalable=no`; print-safe. `web-design-guidelines`
checklist satisfied.

**Rules honored**: no emojis; no em dash; no fabricated content; no
non-functional controls; no dead links; real behavior; no "AI" slop; no
unsolicited assets (only requested screenshots + generated icon).

---

## 6. SEO

- Fully static prerendered HTML; real content in source.
- Per-page `<title>`, `<meta description>`, canonical, robots; `metadataBase`.
- `hreflang` en/id/x-default; per-locale `lang`; `alternateLocale`.
- `sitemap.xml` (all routes + hreflang); `robots.txt`; stable URLs + `trailingSlash`.
- Open Graph + Twitter cards; `theme-color`; manifest; icon.
- `scroll-margin-top`; `id` anchors.
- No duplicate content; `noindex` on root redirect.

## 7. GEO (Generative Engine Optimization)

- Answer-first, factual, self-contained sentences; concise definitions;
  product-specific FAQ with clear Q/A.
- Structured data JSON-LD: `WebSite`, `SoftwareApplication`, `FAQPage`,
  `BreadcrumbList`, `SearchAction`; `inLanguage`.
- `llms.txt` machine-readable summary; `robots.txt` explicitly allows AI
  crawlers (GPTBot, ClaudeBot, Google-Extended, PerplexityBot, OAI-SearchBot,
  Applebot-Extended, etc.).
- `sitemap.xml`; canonical; semantic HTML; tables with headers; `<caption>`;
  `aria-label`; real text not images; no fabricated facts; clear entity naming
  ("Invoices Generator"); stable facts (free, no backend, no tracking, formats,
  languages, themes, modes).
- `translate="no"` on brand; locale-correct `Intl`.

---

## 8. PageSpeed / Core Web Vitals

Target: Lighthouse 100 (or >= 95) mobile + desktop; CLS ~0; fast LCP; low TBT;
good INP.

- Static HTML; no server render on demand; no streaming dependency.
- Minimal JS; one client island; no third-party scripts; no analytics; no fonts.
- No render-blocking; CSS is one bundled file; `defer/async`; `fetchpriority`.
- No external requests at runtime; no CDN needed.
- No layout shift: `width/height` on images; reserved logo box; stable inputs;
  no webfont swap; skeleton not needed.
- `prefers-reduced-motion`; transform/opacity; no layout animation.
- Lazy-load `pdf-lib` + `docx` only on demand; `content-visibility` ready;
  no barrel imports; small bundle.
- Light + dark no-flicker via `theme-init.js` before paint.
- `color-scheme`; system fonts; compressed output; no source maps in prod.
- Static + immutable cache headers for `_next/static` + `assets` on Vercel;
  long cache for HTML safe since rebuild on deploy.
- No `next/image` server optimization needed (static); images from user are
  local; homepage has no heavy images.
- `npm run build` + serve `out/`; measure with Lighthouse CLI / PageSpeed
  Insights against a deploy; no fabricated scores claimed.

---

## 9. Security

**Threat model**: fully static, no backend, no secrets, no DB, no auth, no
server code. All invoice data is local. Uploaded images are local. Generated
PDF/DOCX are local. Primary risks: XSS, unsafe image ingestion, supply chain,
secret leakage, insecure hosting headers, unsafe downloads, ReDoS/abuse.

**Mitigations**:

1. **No backend / no secrets**: no API, no env secrets, no DB, no cookies for
   auth, no tokens in repo; `.gitignore` blocks `.env*`, `.vercel`, keys;
   `vercel-optimize`/CLI tokens via env only; never printed.
2. **XSS**: React escapes all user input; no `dangerouslySetInnerHTML` for user
   data (only JSON-LD with `<` escaped + static); no `eval`; no `new Function`;
   user strings rendered as text; safe attribute binding; no `innerHTML`.
3. **Image ingestion**: `<input type=file accept=image/*>`; validate
   `image/*` + extension; reject > 8 MB; decode via `Image`; re-encode through
   `canvas.toDataURL('image/png')`; strip metadata/scripts; SVG rendered only
   as `<img>` (no script execution); tainted-canvas fallback drops image from
   exports; cap dimensions (4000px); never used as a path; safe alt; no server
   upload; no remote URL fetch; object URLs revoked.
4. **Safe downloads**: `Blob` + `URL.createObjectURL`; `download` attribute;
   `safeFileName` strips path separators + dangerous chars; revoke; correct
   MIME; no `javascript:`; `rel=noopener`.
5. **PDF/DOCX**: generated with vetted libs from data (no HTML injection into a
   renderer); no external resource loading; PDF fonts standard; image embed
   re-encoded PNG; no macros in DOCX; no remote content.
6. **CSP + headers** (`vercel.json`, static-safe; `script-src 'self' 'unsafe-inline'` (Next emits
   hydration inline scripts; `script-src-attr 'none'`); external
   `theme-init.js`; no `eval`; no remote scripts; no user-injected scripts): `default-src 'self'`; `script-src 'self' 'unsafe-inline'`;
   `script-src-attr 'none'`; `object-src 'none'`; `base-uri 'self'`;
   `form-action 'self'`; `frame-ancestors 'self'`; `img-src 'self' data: blob:`;
   `style-src 'self' 'unsafe-inline'` (app uses inline styles minimally);
   `font-src 'self'`; `connect-src 'self'`; `frame-src 'self' blob:`;
   `worker-src 'self' blob:`; `X-Content-Type-Options: nosniff`;
   `X-Frame-Options: SAMEORIGIN`; `Referrer-Policy:
   strict-origin-when-cross-origin`; `Permissions-Policy` disables
   camera/mic/geo/topics; `Cross-Origin-Opener-Policy`; `Cross-Origin-Resource-
   Policy`; `HSTS`; `upgrade-insecure-requests`. For non-Vercel static hosts,
   apply equivalent headers at the web server (documented in `Docs/deployment`).
7. **Supply chain**: minimal deps; exact pinned stable versions; no `latest`;
   `npm ci`; `npm audit` = 0 vulnerabilities; no unmaintained/abandoned;
   no postinstall; lockfile committed; `packageManager`; `.gitignore`;
   `vercel-agent-skills` excluded from build + audit.
8. **localStorage**: versioned key; `try/catch`; minimal fields; no secrets; no
   PII beyond what user typed; clearable; no `eval` of stored data; `JSON.parse`
   guarded; shape-checked. No `sessionStorage` secrets.
9. **No `dangerouslySetInnerHTML` for user input**; no `target=_blank` without
   `rel=noopener`; no `window.opener`.
10. **No tracking**: no analytics; no cookies; no third-party; no network at
    runtime; no telemetry.
11. **Input validation**: numeric fields sanitized (`Number.isFinite`,
    clamped); totals guarded; `toNumber` fallback 0; negative discount clamped;
    no NaN rendering; text fields length safe; no ReDoS regex on user input;
    `safeFileName` sanitization.
12. **Print**: print CSS doesn't leak hidden data; no `@media print` secret
    exposure beyond visible invoice.
13. **No emojis / no em dash** in output (policy); no fabricated claims.

**Known limits (documented, not vulnerabilities)**: no server-side validation
(no server); generated PDF/DOCX not sanitized for re-import; user responsible
for legal invoice fields; `style-src 'unsafe-inline'` acceptable for a static
app with no user-injected styles; `vercel-agent-skills` vendor folder not
audited. No data persistence guarantees beyond optional local draft.

---

## 10. Deployment (Vercel free tier + any server + any machine)

- `npm ci && npm run build` -> `out/`.
- **Vercel**: import repo; framework Next.js; `vercel.json` sets
  `buildCommand`, `outputDirectory=".next"`; Next `output:export` still emits `out/`; Vercel reads `.next/routes-manifest.json`; `out/` for any-server, `installCommand: npm ci`; no env
  needed; `NEXT_PUBLIC_SITE_URL` optional for canonical/sitemap; free tier;
  no functions/DB/secrets. `deploy-to-vercel` skill flow; preview deploys; no
  push without approval. `vercel deploy` / git-push optional (not performed).
- **Any static host**: GitHub Pages / Netlify / Cloudflare Pages / S3 + CDN /
  serve `out/`. Set `NEXT_PUBLIC_SITE_URL` at build.
- **Any low-spec VPS**: serve `out/` with `npx serve out`, `python3 -m
  http.server`, nginx, Caddy; no Node runtime in prod; apply security headers
  at server; build on CI and copy artifact; tiny footprint; no DB.
- **Any machine**: needs only a static file server; works offline after load.
- **Never idle-dies**: no serverless; nothing to sleep; static files always
  served; no cold start; no warm-up; no DB connection.
- **`.gitignore`**: node_modules, `.next`, `out`, `.vercel`, `.env*`, OS, editor,
  test artifacts, logs, `*.tsbuildinfo`. Push to GitHub safely.
- **No secrets** required; no `.env` needed; `.env.example` safe.
- **Stable + no vulnerabilities**: pinned; `npm ci`; `npm audit`.

---

## 11. i18n (English + Indonesian)

- `[locale]` static params `en`,`id`; `/en`,`/id`,`/en/invoice`,`/id/invoice`.
- Typed `UIStrings` dictionary; default `/en`; `hreflang`; `lang`; `Intl`.
- Language switch preserving current path; persisted via URL (and theme
  separately); invoice language independent of UI language; invoice document
  labels localized; `id-ID` + `IDR` defaults for Indonesian; `en-US` + `USD`.
- No hardcoded dates/numbers/currencies (`Intl.DateTimeFormat`,
  `Intl.NumberFormat`); hoisted formatters; `formatDate` safe.
- Language switch does not lose invoice state (same client tree per page; not
  a full reload of data since state is in component; switching route remounts,
  draft persists in localStorage).

---

## 12. Verification

- `npm test` (Node built-in `node:test`, no extra dep): `tests/invoice.test.ts`, 16 unit tests (totals, discount clamp, safe filename, Intl, labels, currencies, sanitize); all pass.
- PageSpeed: `npx lighthouse` (12.4.0) mobile + desktop; **Accessibility 100, Best Practices 100, SEO 100, CLS 0**; Performance captured honestly (local no-CDN/no-gzip/throttled varies; not claiming 100; see `Docs/pagespeed.md`). No fabricated scores.
- SEO/GEO verified in built output. `Docs/pagespeed.md`, `Docs/seo-geo.md`.

- `npm run typecheck` (strict) + `npm run build` (Next runs TS).
- `npm audit` -> 0 vulnerabilities.
- `tsc` no `any`.
- Built (`npm run build`, `next build`, static export, 7 pages).
- Real-browser screenshots: `Docs/screenshots/homepage-desktop.png`,
  `Docs/screenshots/homepage-mobile.png` (Playwright + system Chrome, real
  render, full page). Referenced in `README.md` after Usage.
- Print check: `@media print`, print-only section, `window.print()`.
- a11y checklist; `prefers-reduced-motion`; `prefers-color-scheme`.
- No emojis; no em dash scan.
- No fabricated numbers/content.

---

## 13. Non-goals

No backend, no database, no accounts, no auth, no cloud storage, no analytics,
no paid services, no server-side rendering at request time, no multi-currency
FX, no automated tax/legal compliance engine, no React Native app, no
proprietary fonts/CDNs. (Security lines from policy still apply.)
