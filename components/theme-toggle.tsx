'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/lib/i18n'
import { ui } from '@/lib/i18n'

type Theme = 'light' | 'dark' | 'system'

export function ThemeToggle({ locale }: { locale: Locale }) {
  const t = ui[locale]
  const [theme, setTheme] = useState<Theme>('system')

  useEffect(() => {
    const current = (document.documentElement.dataset.theme as Theme | undefined) ?? 'system'
    setTheme(current === 'light' || current === 'dark' ? current : 'system')
  }, [])

  function apply(next: Theme) {
    setTheme(next)
    const root = document.documentElement
    if (next === 'system') {
      delete root.dataset.theme
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.dataset.resolvedTheme = prefersDark ? 'dark' : 'light'
    } else {
      root.dataset.theme = next
      root.dataset.resolvedTheme = next
    }
    try {
      if (next === 'system') window.localStorage.removeItem('theme')
      else window.localStorage.setItem('theme', next)
    } catch {
      // ignore
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      const dark = root.dataset.resolvedTheme === 'dark'
      meta.setAttribute('content', dark ? '#0d0d0f' : '#ffffff')
    }
  }

  return (
    <div className="theme-toggle" role="group" aria-label={t.navThemeLabel}>
      <span className="sr-only">{t.navThemeLabel}</span>
      <button type="button" aria-pressed={theme === 'light'} className={theme === 'light' ? 'is-active' : ''} onClick={() => apply('light')} title={t.navThemeLight}>
        <SunIcon /> <span className="theme-toggle__text">{t.navThemeLight}</span>
      </button>
      <button type="button" aria-pressed={theme === 'dark'} className={theme === 'dark' ? 'is-active' : ''} onClick={() => apply('dark')} title={t.navThemeDark}>
        <MoonIcon /> <span className="theme-toggle__text">{t.navThemeDark}</span>
      </button>
      <button type="button" aria-pressed={theme === 'system'} className={theme === 'system' ? 'is-active' : ''} onClick={() => apply('system')} title={t.navThemeSystem}>
        <SystemIcon /> <span className="theme-toggle__text">{t.navThemeSystem}</span>
      </button>
    </div>
  )
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M13 3l-1.4 1.4M4.4 11.6 3 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}
function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}
function SystemIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="2" y="3" width="12" height="8" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M6 13h4M8 11v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}
