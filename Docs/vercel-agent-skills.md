# vercel-agent-skills usage

All setups in `vercel-agent-skills/` were read + applied. See `Docs/PLAN.md` section
1 for the full table. Summary + sources (vendored, excluded from build + git):

- `deploy-to-vercel` (v4.0.0): static `out/`, `vercel.json`, preview-only,
  **`outputDirectory` set to `.next` (not `out`)** because Next `output:'export'`
  + Vercel's Next.js builder require `.next/routes-manifest.json`; `out/` is
  still emitted + served and used by any-server; `output:'export'`,
  no push without approval, no token on CLI, no-auth fallback, no curl-verify.
- `vercel-cli-with-tokens` (v1.0.0): env `VERCEL_TOKEN`, `VERCEL_ORG_ID` +
  `VERCEL_PROJECT_ID` together, no `--token`, `--scope`, no `.vercel` edits,
  no `vercel link`/`project inspect` on unlinked, `-y`, `--format json`.
- `vercel-optimize` (v1.2.0): observability-first; greenfield no-traffic static
  = not applicable for metric-backed route audit; minimize Function
  Invocations/Build Minutes/Fast Data Transfer/Edge Requests; `output: export`;
  no source scan without signals; not applied as a runtime audit. Next.js
  supported; Astro limited note acknowledged.
- `vercel-react-best-practices` (v1.0.0): applied (see PLAN section 1).
- `vercel-composition-patterns` (v1.0.0): applied.
- `vercel-react-view-transitions` (v1.0.0): React 19.3 + Next 16, no flag,
  `<ViewTransition>`; directional `nav-forward`/`nav-back`; `transitionTypes` on
  `next/link`; shared-element morph; same-route `key`+`name`+`share`; list
  identity; persistent `site-header`; reduced-motion; no flicker.
- `vercel-react-native-skills` (v1.0.0): N/A native; transferable principles
  applied; mobile version is responsive web.
- `web-design-guidelines` (v1.1.0): full checklist applied.
- `writing-guidelines` (v1.0.0): applied.

No emojis. No em dash. No fabricated claims. No unrequested packages from the
skills; screenshots use dev-time Playwright + system Chrome, not a project
dependency. `npm audit` clean.
