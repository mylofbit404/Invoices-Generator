# Security

Static site. No backend, no database, no auth, no secrets, no server code. All
invoice data and images are local to the browser. Generated PDF/DOCX are local.
Nothing is uploaded. No analytics. No cookies for tracking. No telemetry.

## Headers + CSP (vercel.json; replicate on other hosts)

`default-src 'self'`; `script-src 'self' 'unsafe-inline'`; `script-src-attr 'none'`;
`object-src 'none'`; `base-uri 'self'`; `form-action 'self'`;
`frame-ancestors 'self'`; `img-src 'self' data: blob:`;
`style-src 'self' 'unsafe-inline'`; `font-src 'self'`; `connect-src 'self'`;
`frame-src 'self' blob:`; `worker-src 'self' blob:`; `manifest-src 'self'`;
`X-Content-Type-Options nosniff`; `X-Frame-Options SAMEORIGIN`;
`Referrer-Policy strict-origin-when-cross-origin`; `Permissions-Policy`
camera/mic/geo/topics off; `Cross-Origin-Opener-Policy same-origin`;
`Cross-Origin-Resource-Policy same-origin`; `HSTS`; `upgrade-insecure-requests`.
Only our external `theme-init.js` + Next's own hydration inline scripts; `script-src-attr 'none'`; no `eval`; no remote scripts; no user-injected scripts; no `dangerouslySetInnerHTML` for user data.

## XSS

React escapes; user input rendered as text; no `dangerouslySetInnerHTML` for
user data; only JSON-LD uses `dangerouslySetInnerHTML` with `<` escaped +
static; no `eval`; no `new Function`; safe attribute binding; no `innerHTML`;
no `target=_blank` without `rel=noopener`; no `javascript:` URLs.

## Image ingestion

Validate `image/*` + extension; reject > 8 MB; decode `Image`; re-encode through
canvas to clean PNG; strip metadata/scripts; cap 4000px; SVG only as `<img>`
(no script exec); tainted-canvas fallback drops image from export; never used
as path; safe alt; no server upload; no remote URL fetch; object URLs revoked.

## Safe downloads

`Blob` + `URL.createObjectURL`; `download`; `safeFileName` strips path
separators + dangerous chars; revoke; correct MIME; `rel=noopener`. No
`javascript:`. PDF/DOCX from vetted libs on data (no HTML injection); no macros;
no remote content; re-encoded PNG.

## Input validation

`Number.isFinite`; clamp; totals guard; no NaN; discount clamped [0,subtotal];
`toNumber` fallback 0; safe filenames; no ReDoS on user input; `JSON.parse`
guarded; localStorage `try/catch` + version + shape check; no `eval` of stored.

## Supply chain

Minimal deps; exact pinned stable versions; no `latest`; `npm ci`; lockfile;
`npm audit` 0 vulnerabilities; no unmaintained; no postinstall;
`packageManager`; `vercel-agent-skills` excluded; `.gitignore`. No secrets in
repo; `.env*` ignored; CLI tokens env-only; never printed.

## localStorage

Versioned key; minimal; no secrets; no PII beyond user-typed; clearable;
`try/catch`; no `eval`; guarded parse. No `sessionStorage` secrets.

## No tracking / no secrets

No analytics; no third-party; no network at runtime; no cookies; no telemetry;
no backend; no env secrets; no DB.

## Vercel Agent Skills security notes

Per `vercel-optimize` + `vercel-cli-with-tokens`: never `VERCEL_TOKEN` on
command line; env only; no token in repo; no `vercel link` side effects used to
detect state; no curl of deployed URL to verify; no `vercel project inspect`
on unlinked dir. Not deployed by tooling.

## Known limits

No server-side validation (no server); generated files not sanitized for
re-import; user responsible for legal invoice fields; `style-src
'unsafe-inline'` acceptable (no user-injected styles); vendor folder not
audited. No claim of formal audit; `npm audit` clean + design review only.
