# Accessibility (WCAG AA)

Applies `vercel-agent-skills/web-design-guidelines` checklist.

## Semantics

- Semantic landmarks `<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`,
  `<article>`, `<form>`, `<fieldset>`, `<legend>`, `<table>`, `<caption>`,
  `<th scope>`, `<dl>`, `<details>`.
- One `<h1>`; hierarchical `<h2>`-`<h4>`; `scroll-margin-top`.
- `<button>` for actions; `<a>`/`<Link>` for navigation; no `<div onClick>`.
- `<label>` + `htmlFor`; `<fieldset>`/`<legend>`; no `autoFocus` abuse.
- `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-live="polite"`,
  `aria-current`, `aria-pressed`, `aria-checked`, `role="radiogroup"`,
  `role="status"`, `role="alert"`, `aria-hidden` on decorative icons,
  `aria-atomic`, `sr-only`.
- Skip link to `#main`. `<html lang>`. `touch-action: manipulation`.

## Keyboard + focus

- All controls keyboard reachable + operable; native controls used.
- Visible `:focus-visible` ring; never `outline:none` without replacement.
- No focus trap removal; `scroll-margin-top`; sticky header does not cover
  focus. `prefers-reduced-motion` honored. No gesture-only without alternative.

## Visual

- Contrast >= 4.5:1 (AA) in light + dark; not color-only; `color-scheme`.
- `prefers-color-scheme` + explicit toggle; no-flash; print forces light.
- `prefers-reduced-motion` disables motion; transform/opacity only; no `all`.
- No `user-scalable=no`; no `maximum-scale=1`; responsive; no horizontal scroll;
  touch targets >= 44px; safe-area insets; `overscroll-behavior`.
- Long content `break-word` + `min-w-0`; empty states; loading + `aria-live`;
  error states with fix; `role="alert"`.
- `Intl` formatting; `tabular-nums`.

## Forms

- `name`, `autocomplete`, correct `type`, `inputmode`, `spellcheck` off where
  needed; never block paste; labels clickable; inline error; `aria-live`;
  `novalidate` not used to bypass; submit not blocked unnecessarily.
- Native `<select>` explicit colors; works dark.

## Images

- `alt` (or `alt=""` decorative + `aria-hidden`); explicit width/height; no CLS;
  lazy where appropriate; user image has alt field; logo optional.
- `<img>` for user SVG (no script execution); re-encoded PNG for exports.
