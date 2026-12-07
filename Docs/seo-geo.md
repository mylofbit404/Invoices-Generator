# SEO + GEO

Fully static prerendered HTML. Real content in source. Semantic HTML.

## SEO

- `<title>`, `<meta description>`, canonical, robots per page; `metadataBase`.
- `hreflang` en/id/x-default; per-locale `lang`; `alternateLocale`.
- `sitemap.xml` all routes + hreflang; `robots.txt`; `trailingSlash`; stable
  URLs; `noindex` on `/` redirect.
- Open Graph + Twitter; `theme-color`; manifest; SVG icon; `scroll-margin-top`.
- No duplicate; no client-only critical content.

## GEO (Generative Engine Optimization)

- Answer-first, factual, self-contained sentences; concise definitions.
- Product-specific FAQ with clear Q/A (not generic).
- JSON-LD `@graph`: `WebSite`, `SoftwareApplication`, `FAQPage`,
  `BreadcrumbList`, `SearchAction`; `inLanguage`; `offers` free; real
  `featureList`; `isAccessibleForFree`.
- `public/llms.txt` machine-readable summary.
- `robots.txt` allows all + AI crawlers (GPTBot, ChatGPT-User, OAI-SearchBot,
  ClaudeBot, Claude-Web, anthropic-ai, Google-Extended, PerplexityBot,
  Perplexity-User, Applebot-Extended, Bytespider, CCBot, Amazonbot).
- Sitemap; canonical; semantic `<table>`+`<caption>`+`<th>`; `aria-label`;
  text not images; no fabricated facts; stable entity naming; locale-correct
  `Intl`; `translate="no"` on brand.

## Verify

`npm run build`; inspect `out/en/index.html`; `curl robots.txt`, `sitemap.xml`,
`llms.txt`; validate JSON-LD; Lighthouse SEO; no fabricated scores claimed.
