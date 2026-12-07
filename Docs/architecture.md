# Architecture

Static, serverless, backend-free. Next.js 16 App Router + React 19 + TypeScript,
`output: 'export'`. Every page is prerendered to `out/`. Only the invoice app and
two small controls are client components. No data fetching, no API routes, no
server actions, no middleware, no edge/serverless functions, no database.

## Rendering

- `app/layout.tsx`: root `<html lang>`, `<head>`, `theme-init.js`, viewport,
  `color-scheme`, metadata. Lang tracks `[locale]`.
- `app/page.tsx`: `/` -> meta refresh + link to `/en/`; `noindex`.
- `app/[locale]/layout.tsx`: `generateStaticParams` `en` + `id`; header, nav,
  footer; `hreflang`; `notFound` for unknown locale.
- `app/[locale]/page.tsx`: SEO + GEO homepage; JSON-LD; product-specific FAQ.
- `app/[locale]/invoice/page.tsx`: invoice app.
- `app/not-found.tsx`.

## State

Single `Invoice` object. Totals derived during render (`computeTotals`). No
redundant state; controlled inputs; functional updates; no effects for derived
values. Optional versioned `localStorage` draft (`lib/draft.ts`, safe `try/catch`,
guarded `JSON.parse`, shape check, clearable).

## Output pipeline

`Invoice` -> `<InvoiceDocument>` (preview + printable) ; `lib/pdf.ts` (`pdf-lib`,
dynamic `import`, blob URL, safe name) ; `lib/docx.ts` (`docx`, dynamic `import`,
blob, safe name). Same data; no divergence. Heavy libs are not in first paint.

## Media

`lib/image.ts`: `<input type=file>`; validate `image/*` + extension; <= 8 MB;
decode `Image`; re-encode `canvas.toDataURL('image/png')`; cap 4000px; strip
metadata/scripts; tainted-canvas fallback drops from export; safe name; no
remote fetch; object URLs revoked; optional alt.

## i18n

Typed dictionaries (`lib/i18n.ts`); `[locale]`; `Intl` (`lib/invoice.ts`);
invoice language independent. See `Docs/i18n.md`.

## Build / deploy

`next.config.ts` `output:'export'`, `trailingSlash`, `no poweredByHeader`.
`vercel.json`. `npm ci && npm run build`. See `Docs/deployment.md`.

## Files

See `Docs/PLAN.md` section 3. No emojis. No em dash. No fabricated claims.
