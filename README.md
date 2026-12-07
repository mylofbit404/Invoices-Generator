![Invoices Generator - homepage, desktop version](./Docs/screenshots/homepage-desktop.png)

# Invoices Generator

## Badges

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Stack](https://img.shields.io/badge/stack-Next.js%2016%20%2B%20React%2019-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Vercel%20%7C%20Any%20static%20host-lightgrey)
![License](https://img.shields.io/badge/license-MIT-green)
![Vulnerabilities](https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-brightgreen)
![Tests](https://img.shields.io/badge/tests-16%20passing-brightgreen)

## Description

A lightweight, fast, SEO and GEO optimized invoice generator website. Create a
professional invoice, preview it live, then export a PDF or Word (DOCX) document
or print it. Bilingual English and Indonesian, light and dark themes, mobile and
desktop, fully private client-side processing, no backend, no tracking, no
account. Builds to a static site that never dies when idle and deploys to Vercel
free tier or any static host, low-spec VPS, or any machine.

All project markdown lives in `Docs/` except this `README.md`. The full
brainstorming + plan is `Docs/PLAN.md`. See `Docs/` for architecture,
deployment, i18n, accessibility, security, SEO/GEO, UI/UX, printing/exports,
PageSpeed, and applied vercel-agent-skills.

## Features

- **Live invoice preview**: see the invoice update as you type; Docs view or generated PDF view.
- **PDF export**: download a clean, selectable-text PDF generated in your browser (`pdf-lib`, lazy-loaded).
- **DOCX export (docs)**: download a Word `.docx` generated in your browser (`docx`, lazy-loaded).
- **Print section**: printable section + print stylesheet; always light; `window.print()`; clean `@page`.
- **Output modes**: preview-only; preview + export (PDF + DOCX); preview + print. Preview-only can still show Docs or PDF.
- **Optional media upload**: PNG, JPG, WEBP, GIF, BMP, AVIF, SVG, other images; validated + re-encoded to PNG on device; optional alt text; safe to leave empty; rendered on the invoice; never breaks layout; nothing uploaded.
- **Complete invoice fields**: number, issue/due dates, currency (15), invoice language, from + bill-to, line items (description, qty, unit price, amount, add/remove), tax rate, discount (amount or percent), notes, terms; live totals (subtotal, discount, tax, total).
- **Bilingual EN + ID**: UI and invoice language; `hreflang`; per-locale `lang`; locale-aware `Intl` number/currency/date; `id-ID` + `IDR` for Indonesian.
- **Light + dark theme**: follows system; explicit toggle; no flash; remembers choice; print always light.
- **SEO optimized**: static prerendered HTML; canonical; `hreflang`; `sitemap.xml`; `robots.txt`; JSON-LD; OG/Twitter; product-specific FAQ; semantic HTML.
- **GEO optimized**: `llms.txt`; structured data; answer-first content; AI-crawler-friendly `robots.txt`; machine-readable facts.
- **Rich, safe animation**: React View Transitions (directional route slides, shared-element morph, same-route crossfade, list identity); persistent anchored header; scroll-reveal; micro-interactions; transform/opacity only; no CLS; `prefers-reduced-motion` disables all; disabled for print; no third-party.
- **Fast + lightweight**: no server; no external fonts/CDN/analytics; tiny payload; dynamic imports for PDF/DOCX; no layout shift; reduced-motion; high PageSpeed targets.
- **Accessible**: WCAG AA; keyboard; visible focus; labelled controls; `aria-live`; `alt`; semantic; reduced motion; mobile + desktop; no color-only info.
- **Private + secure**: no backend; no tracking; no secrets; XSS-safe; safe image re-encode; CSP + security headers; safe downloads; `npm audit` clean; pinned stable versions.
- **Works offline**: after first load, no network needed.
- **Optional local draft**: versioned `localStorage`, clearable; no server storage.
- **Static, idle-safe**: nothing runs when no one visits; no cold start; no DB.

## Tech Stack

- **Language**: TypeScript 5.9.3 (strict)
- **Framework**: Next.js 16.5.0 (App Router), `output: 'export'` static
- **UI**: React 19.3.1
- **Styling**: hand-written CSS custom properties (no Tailwind, no UI lib)
- **i18n**: built-in App Router `[locale]` + typed dictionaries (en, id)
- **PDF**: `pdf-lib` 1.17.1 (dynamic import)
- **DOCX**: `docx` 9.16.2 (dynamic import)
- **Print**: native CSS print + `window.print()`
- **Rendering**: fully static; no backend; no database; no API routes
- **Tests**: Node built-in `node:test`, no extra dep (`npm test`, 16 tests)
- **Package manager**: npm + lockfile + exact pinned versions
- **Deployment**: Vercel (free tier) static; any static host; any server/machine

## Requirements

- **Node.js** >= 18.18.0 for building (Node 22+ recommended; tested on Node 26; Vercel CLI discontinues Node 20)
- **npm** >= 9 (uses `npm ci` + lockfile); no pnpm/yarn required; `.nvmrc` + `.node-version`
- **Production runtime**: none. `out/` is static HTML/CSS/JS; serve with anything. No database, no secrets.
- No external services, fonts, CDNs, or network access required at runtime.
- Build machine can be low-spec; production can be a low-cost VPS or Vercel free tier.

## Getting Started

```bash
# 1. Clone / open the project
cd "Invoices Generator"

# 2. Install pinned, audited dependencies
npm ci

# 3. Develop
npm run dev
# open http://localhost:3000  -> redirects to /en
# English:   http://localhost:3000/en
# Indonesian: http://localhost:3000/id
# App:       http://localhost:3000/en/invoice   (or /id/invoice)

# 4. Type-check (strict)
npm run typecheck

# 5. Run all tests
npm test

# 6. Build static site -> ./out
npm run build

# 7. Security audit
npm audit

# 8. Serve the static output anywhere (pick one)
npm run start                          # serve out
npx serve out                          # any port
python3 -m http.server 8000 -d out     # no install
# or nginx/Caddy/Netlify/GitHub Pages/Vercel serving ./out
```

## Usage

### As a website

- Homepage: `/en` (English) and `/id` (Indonesian); `/` redirects to `/en`.
- Create an invoice: `/en/invoice` or `/id/invoice`.
- Switch language with the EN/ID control; switch theme Light/Dark/System.
- Fill invoice details; the preview updates live.
- Optionally upload a logo/image; leave empty safely.
- Choose **result view**: Docs or PDF.
- Choose **mode**:
  - **Preview only**: no export/print controls.
  - **Preview + export**: Download PDF + Download DOCX (docs).
  - **Preview + print**: Printable section + Print.
- **Print section**: in preview + print mode, print a clean copy; or use your
  browser print dialog; printing hides chrome and uses a light layout.
- **Save draft / Clear draft**: versioned local `localStorage`; nothing leaves
  your device. **Reset** starts fresh.

### Exports

- **PDF**: `<invoice-number>.pdf`, generated on device, selectable text.
- **DOCX (docs)**: `<invoice-number>.docx`, generated on device, Word-compatible.
- **Print to PDF**: use your browser print dialog on the print section.

### Deploy

- **Vercel free tier**: import repo; framework Next.js; `vercel.json` applied;
  `"outputDirectory": ".next"`, `output: 'export'` emits `out/`, `npm ci`,
  `npm run build`, no functions, no DB, no secrets. No push performed.
- **Any static host / any low-spec VPS / any machine**: `npm ci && npm run
  build`, then serve `./out`. Set `NEXT_PUBLIC_SITE_URL` at build for canonical.
  Apply security headers at the server (see `Docs/deployment.md`); `vercel.json`
  includes them for Vercel.
- Never dies when idle: no server runtime, no cold start, no database.

## Screenshots

Real captures of the homepage (English) rendered in a headless browser, current
viewport, not full-page. Stored in `Docs/screenshots/`. Light theme shown; dark
works too. The desktop output is also shown at the top of this README.

### Homepage - Desktop

![Homepage desktop version](./Docs/screenshots/homepage-desktop.png)

### Homepage - Mobile

![Homepage mobile version](./Docs/screenshots/homepage-mobile.png)

## Configuration

No configuration is required. All values below are optional.

| Variable | Purpose | Default |
|----------|---------|---------|
| `NEXT_PUBLIC_SITE_URL` | Absolute base URL for canonical, Open Graph, sitemap, JSON-LD, `robots.txt` sitemap. Build time. | `https://invoices-generator.example.com` |
| `VERCEL_TOKEN` | Optional for Vercel CLI; env only, never committed, never `--token`. | unset |
| `VERCEL_ORG_ID` + `VERCEL_PROJECT_ID` | Optional Vercel CLI; set together; env only. | unset |
| `NEXT_TELEMETRY_DISABLED` | Disable Next telemetry. Set `1` in `vercel.json`. | `1` |
| `NO_COLOR` | Standard terminal hint; site has no CLI output. Not used. | unset |

No secrets are needed. No `.env` is required. `.gitignore` blocks `.env`, `.env.*`,
`.env*.local`, `.vercel`, keys, `node_modules`, `.next`, `out`. `!.env.example`.

Theme + language preferences are stored client-side; invoice draft is a
versioned `localStorage` key; nothing is sent anywhere.

## Deployment

See `Docs/deployment.md`. Short version:

```bash
npm ci
npm run build          # -> ./out (static)
# Vercel: outputDirectory ".next", output:'export', vercel.json applied, no secrets
# Anywhere: serve ./out static files; cache /_next/static/* immutable
```

- **Vercel free tier**: zero serverless functions, zero ISR, zero image service,
  zero middleware; tiny build; `vercel.json` ready; `outputDirectory ".next"`.
- **Any low-spec VPS**: tiny artifact; no Node in production; no DB; cheap.
- **Any machine / offline**: static files; works without network after first load.
- **Idle-safe**: no cold start; no sleep; nothing to keep warm; always served.
- **GitHub**: `.gitignore` ready; no secrets; `AGENTS.md` not needed; commit
  `package-lock.json`, `next-env.d.ts`, `Docs/`, `Docs/screenshots/`, `public/`.
- **Troubleshooting**: `[NEXT_NO_ROUTES_MANIFEST]` -> `outputDirectory ".next"`
  + `output:'export'` + `npm run build` + vercel.json override; see
  `Docs/deployment.md`.

## License

MIT License. See `LICENSE`. No emojis. No em dash. No fabricated claims.
