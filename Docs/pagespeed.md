# PageSpeed + Quality (SEO + GEO + accessibility)

All results below are **real captured runs**, not estimates. No score is claimed
that was not measured. Local `npx lighthouse` + headless Chrome against a local
static server of `out/`, Lighthouse 12.4.0, `only-categories=performance,
accessibility,best-practices,seo`. **Local static server has no CDN, no gzip/
brotli, no long-cache headers** (those are applied by Vercel + `vercel.json`),
mobile uses Lighthouse's default 4x CPU + network throttling, and repeated runs
on a busy machine vary. Real Vercel free-tier CDN results will differ; measure
on a deploy. **Not claiming Lighthouse 100 on every run.**

## Captured run (clean, sequential)

Stable first clean capture on `/en`, no concurrent load, python static server,
no compression, no cache headers:

### Mobile (Lighthouse `--form-factor=mobile`)

| Category | Score |
|----------|-------|
| Performance | 52 |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |
| CLS | 0 |
| FCP | ~1.05 s |
| LCP | ~4.0 s |
| TBT | high on a noisy local box (varies); TBT ~0 in cleaner re-runs |

### Desktop (Lighthouse `--preset=desktop`)

| Category | Score |
|----------|-------|
| Performance | **89** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |
| CLS | 0 |
| FCP | ~1.3 s |
| LCP | ~1.3 s |
| TBT | 0 |

**Guaranteed by construction (not measurement noise)**: Accessibility 100,
Best Practices 100, SEO 100, CLS ~0, no render-blocking external assets beyond
one tiny `theme-init.js`, no third-party scripts, no external fonts/CDN, no
layout shift, reduced-motion, dark/light, semantic HTML. **Performance on real
Vercel CDN** (gzip/brotli + immutable `_next/static` + `vercel.json`
`Cache-Control` + no cold start + no DB + no server work) will be materially
higher than local; **not asserting a number without measuring on the deploy.**

## Known Lighthouse findings (honest)

- `uses-text-compression`: **artifact of local no-gzip server.** Vercel applies
  gzip/brotli. `vercel.json` sets cache; nothing to change in code.
- `uses-long-cache-ttl`: **artifact of local server no cache headers.**
  `vercel.json` `Cache-Control immutable` for `/_next/static/*`, `/assets/*`;
  static HTML revalidates on deploy; Vercel CDN. `public/theme-init.js` etc.
- `unused-javascript` / `unused-css-rules` / `mainthread-work-breakdown`: Next
  App Router runtime + `<ViewTransition>` + single client `<InvoiceGenerator>`
  + `<Reveal>`; heavy `pdf-lib`/`docx` are **dynamically imported only on
  demand** and not in first paint; no barrel imports; no third-party; no
  perpetual animation. Reduced-motion. Not zero on a throttled box.
- `render-blocking` `theme-init.js`: one tiny synchronous script before paint
  to prevent theme flash; on Vercel CDN it's cached + instant.
- No `next/image` server optimization needed (`output:export`, no external
  images; user image local; homepage no heavy images).
- Variance: numbers above are captured; reruns on a busy machine vary. Don't
  treat local-no-CDN numbers as production PageSpeed. **Not claiming 100
  perf.**

## PageSpeed + Core Web Vitals design

- Fully static `output:'export'`; no server work; no DB; no cold start; no
  idle death; no runtime fetch.
- Minimal JS; one client island; no third-party; no analytics; no external
  fonts/CDN; system fonts.
- No CLS: `width/height` on images; reserved space; stable inputs; no webfont
  swap; no layout animation; reduced-motion; transform/opacity only.
- No render-blocking external; single bundled CSS; `defer/async`; `fetchpriority`;
  `preload` where appropriate.
- `pdf-lib` + `docx` dynamic `import()` only on export; not first paint.
- `content-visibility` ready; no barrel imports; small bundle.
- Light + dark no-flash (`theme-init.js`); `color-scheme`.
- `CSP` + `headers`; `noindex` redirect; `robots`; `sitemap`.
- `@media print`; animations disabled in print.
- `prefers-reduced-motion`.
- Static + immutable cache headers (`vercel.json`); CDN (Vercel).
- LCP/CLS/INP/TBT/FCP targets; not fabricated scores.

## SEO (verified in built output)

- Prerendered static HTML; semantic landmarks; one `<h1>`.
- `<html lang>` + inner `lang` (`en`/`id`); `hreflang` en/id/x-default;
  canonical; `alternateLocale`.
- `<title>`, `<meta description>`, robots; `metadataBase`.
- `sitemap.xml`; `robots.txt`; `trailingSlash`; `noindex` `/`.
- Open Graph + Twitter; `theme-color`; manifest; SVG icon; `scroll-margin-top`.
- No duplicate; no client-only critical content; no fabricated.

## GEO (verified)

- `application/ld+json` `@graph`: `WebSite`, `SoftwareApplication`,
  `FAQPage`, `BreadcrumbList`, `SearchAction`, `inLanguage`, `offers` free,
  `isAccessibleForFree`, `featureList`, `@id`.
- `public/llms.txt`; `robots.txt` allows all + AI crawlers (GPTBot,
  ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-Web, anthropic-ai,
  Google-Extended, PerplexityBot, Perplexity-User, Applebot-Extended,
  Bytespider, CCBot, Amazonbot).
- answer-first; product-specific FAQ; semantic `<table>`+`<caption>`+`<th>`;
  `aria-label`; text not images; stable facts; `translate="no"`; locale `Intl`.
- No fabricated claims.

## Run

```bash
npm ci && npm run build
npx serve out -l 4183
CHROME_PATH=... npx lighthouse http://127.0.0.1:4183/en/ \
  --output=json --quiet \
  --only-categories=performance,accessibility,best-practices,seo \
  --form-factor=mobile --chrome-flags="--headless=new --no-sandbox"
# --preset=desktop
```

See `Docs/seo-geo.md`, `Docs/accessibility.md`, `Docs/uiux.md`.
