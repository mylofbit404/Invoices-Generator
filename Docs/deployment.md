# Deployment

Output is a static `out/` directory. No server runtime, no database, no secrets,
no functions. Nothing runs when no one visits; no cold start; no idle death.

## Build

```bash
npm ci
npm run build      # next build -> ./out
npm run typecheck  # optional strict check
npm audit          # expect 0 vulnerabilities
```

Node >= 18.18 (20+ recommended). Production needs no Node.

Optional `NEXT_PUBLIC_SITE_URL` at build time for canonical/OG/sitemap/JSON-LD;
default `https://invoices-generator.example.com`. Replace with your real domain
and update `public/robots.txt` + `public/sitemap.xml` sitemap URL accordingly.

## Vercel free tier

1. Push to GitHub (`.gitignore` ready; no secrets).
2. Vercel -> New Project -> import. Framework: Next.js.
3. `vercel.json` applied: `framework nextjs`, `buildCommand npm run build`,
   `outputDirectory .next`, `installCommand npm ci`, security headers, `/`->`/en`.
4. No env required. No functions, no DB, no ISR, no image service, no middleware.
5. Free tier is sufficient (static, tiny). Preview deploys on PRs; production on
   main. No push is performed by tooling without approval.

CLI (optional, per `vercel-agent-skills/deploy-to-vercel` +
`vercel-cli-with-tokens`): `npx vercel@latest deploy . -y --no-wait` (preview);
`VERCEL_TOKEN` via env only; never `--token`; never `git push` without approval;
no-auth fallback `npx vercel@latest deploy . --temporary -y`. Not required.

## Any static host

GitHub Pages, Netlify, Cloudflare Pages, S3 + CDN, nginx, Caddy. Serve `out/`.
SPA fallback not needed (real per-locale HTML). `trailingSlash` used.

## Any low-spec VPS / any machine

```bash
npm ci && npm run build
# then any static server:
npm run start   # serve out
python3 -m http.server 8000 -d out
# or nginx/Caddy serving ./out
```

Tiny artifact; no DB; no Node in prod; cheap; works offline after first load.

## Security headers on non-Vercel hosts

`vercel.json` applies headers on Vercel. For other servers, replicate:
`X-Content-Type-Options nosniff`, `X-Frame-Options SAMEORIGIN`,
`Referrer-Policy strict-origin-when-cross-origin`, `Permissions-Policy`,
`Strict-Transport-Security`, `Cross-Origin-Opener-Policy same-origin`,
`Cross-Origin-Resource-Policy same-origin`, and the CSP in `Docs/security.md`.
Cache `/_next/static/*` + `/assets/*` immutable; HTML revalidate.

## `.gitignore`

`node_modules`, `.next`, `out`, `dist`, `.vercel`, `.env*`, `!.env.example`,
OS, editor, test artifacts, logs, `*.tsbuildinfo`. No secrets committed.

## Idle-safe

No serverless function, no warm-up, no DB connection, no background job. Static
files are always available. Nothing to "die" when no one visits.


## Troubleshooting

### `[NEXT_NO_ROUTES_MANIFEST] ... /out/routes-manifest.json couldn't be found`

Root cause: `outputDirectory` was `out`, but Next.js `output: 'export'` + Vercel's
Next.js builder require `routes-manifest.json` at `.next/routes-manifest.json`.
`out/` is only the static site output; it has no `routes-manifest.json`.

Fix (applied in `vercel.json`): `"outputDirectory": ".next"`, `framework:
nextjs`, `buildCommand: npm run build`, `installCommand: npm ci`, and
`output: 'export'` in `next.config.ts`. Vercel reads `.next`, then serves the
exported static `out/`. `out/` is still produced for any-server.

Also ensure the project **Output Directory** setting in Vercel is `.next` (or
empty); `vercel.json` overrides it. `npm run build` must complete (TypeScript
clean). `.vercel/` is local-only, not committed.

### `engines ... automatically upgrade when a new major Node.js Version is released`

Removed open `engines.node: ">=18.18.0"`. Added `.nvmrc` / `.node-version`
(`22`) + `packageManager`. No auto-upgrade warning. (Your Vercel Node version
setting wins.)

### `npm warn Unknown env config "cache-dir"`

Emitted by Vercel-injected `npm_config_cache-dir`, not project config; harmless.
No `.npmrc` `cache-dir` is set here.

### Next.js telemetry notice

Set `NEXT_TELEMETRY_DISABLED=1` in `vercel.json` `env`. (No effect on output.)

### `@vercel/...` / `node_modules`

`npm ci`; `node_modules` not committed; `.gitignore`.
