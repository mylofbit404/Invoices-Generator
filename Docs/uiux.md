# UI / UX

Design Read: calm, precise, document-first professional tool; quiet ink on
paper; single teal accent; hairline rules; tabular numerals; generous
whitespace; nothing decorative. Identity motif: hairline rule + tabular
numerals + ledger tick. Light + dark + print. Not a marketing splash.

Dials (antislop): ENERGY 2 Balanced; RHYTHM 1->2; MOTION 3 (rich, purposeful, reduced-motion-safe, perf-safe).

## Palette

Neutral ink + paper; `--accent` teal `#0f766e` light / `#2dd4bf` dark; semantic
`--danger`, `--success`; `--accent-weak`. No blue/purple gradient; no glow; no
glass spam; no background grid; no 5-7 colors; max 2-3 core + 1 accent. Solid.
Radius scale; shadow only on document card; `color-scheme`. `prefers-color-
scheme` + toggle; no flash; print forces light. Light + dark both work.

## Typography

System font stack (no external font; no FOUT/CLS); hierarchy; readable measure;
`text-wrap: balance/pretty`; `tabular-nums` for money; `<caption>`/`<th>`;
sentence case + Title Case; `...`; curly quotes; no em dash; `translate=no`.

## Layout

CSS grid/flex; `max-width`; mobile-first; no JS measurement; no horizontal
overflow; responsive breakpoints; safe-area insets; sticky header; print removes
chrome. Separate mobile + desktop screenshots. `content-visibility` ready.

## States

Empty (no image, no items, blank fields), loading (`aWorking`, PDF busy,
`aria-live`), error (media, export, `role=alert`). Every control has real
behavior. No dead links. No non-functional controls.

## Motion

Rich but purposeful; perf + a11y first. Only `transform`/`opacity`; no
`transition: all`; no CLS; no layout-thrash; no autoplay; no perpetual loops;
`prefers-reduced-motion` disables all; interruptible; animate wrapper not SVG.
`--duration-exit/enter/move`, `--ease-*`.

- **View Transitions** (React 19.3 + Next 16, native, no flag, no third-party;
  see `node_modules/next/dist/docs/app/guides/view-transitions.md` +
  `vercel-agent-skills/vercel-react-view-transitions`):
  - directional `nav-forward` / `nav-back` route slides via `next/link
    transitionTypes`; page `<ViewTransition enter/exit>`; `default="none"`.
  - shared-element morph (`name`, `share="morph"`, explicit `share`,
    `default="none"`); `via-blur`.
  - same-route crossfade (`key` + `name` + `share`, `enter/exit`).
  - list identity: keyed `<ViewTransition>` + `startTransition`.
  - `slide-up` / `slide-down`, `fade-in` / `fade-out`.
  - persistent anchored `site-header` (`viewTransitionName`, no animation).
  - `::view-transition pointer-events:none`; reduced-motion zeroes durations;
    graceful no-animation fallback; not on layout; not on print.
- **Scroll reveal**: `<Reveal>` client component; SSR visible;
  `IntersectionObserver`; `.reveal`, `.is-armed`, `.is-visible`;
  transform+opacity; no JS fallback; no CLS; print + reduced-motion safe.
- **Micro-interactions**: button hover/active, card hover lift, brand micro-
  rotate, segmented/theme/lang, media `pop`, accordion, visible focus; line
  items/totals/views/media via `startTransition` + `<ViewTransition>`; typing
  instant. Reduced-motion aware. Print disabled.

## Content rules

No emojis; no em dash; no fabricated claims/numbers/testimonials/assets;
active voice; second person; specific labels; `...`; `&`; no AI buzzwords; no
"trusted by"; no stat cards; no filler; product-specific FAQ. Real screenshots.
No unsolicited assets.

## Accessibility

See `Docs/accessibility.md`. WCAG AA. Keyboard. Focus. Labels. `aria-live`.
`alt`. Not color-only. Mobile + desktop. Reduced motion.

## Print

Clean printable invoice; `@media print`; hide chrome; force light; `@page`;
page-break; `window.print()`. See `Docs/printing-exports.md`.

## Rules from vercel-agent-skills

`web-design-guidelines` + `writing-guidelines` + antislop applied. See
`Docs/vercel-agent-skills.md`.
