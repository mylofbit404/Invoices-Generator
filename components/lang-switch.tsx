'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/i18n'
import { ui } from '@/lib/i18n'

export function LangSwitch({ locale }: { locale: Locale }) {
  const t = ui[locale]
  const pathname = usePathname() || `/${locale}`
  const rest = pathname.replace(/^\/(en|id)(?=\/|$)/, '').replace(/\/+$/, '')
  const suffix = rest === '' ? '/' : `${rest}/`

  return (
    <nav className="lang-switch" aria-label={t.navLanguage}>
      <Link
        href={`/en${suffix}`}
        hrefLang="en"
        lang="en"
        aria-current={locale === 'en' ? 'true' : undefined}
        className={locale === 'en' ? 'is-active' : ''}
        transitionTypes={['nav-back']}
      >
        EN
      </Link>
      <span aria-hidden="true" className="lang-switch__sep">
        /
      </span>
      <Link
        href={`/id${suffix}`}
        hrefLang="id"
        lang="id"
        aria-current={locale === 'id' ? 'true' : undefined}
        className={locale === 'id' ? 'is-active' : ''}
        transitionTypes={['nav-forward']}
      >
        ID
      </Link>
    </nav>
  )
}
