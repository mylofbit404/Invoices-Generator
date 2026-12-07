import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isLocale, locales, ui, type Locale } from '@/lib/i18n'
import { ThemeToggle } from '@/components/theme-toggle'
import { LangSwitch } from '@/components/lang-switch'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const lang: Locale = isLocale(locale) ? locale : 'en'
  const t = ui[lang]
  return {
    title: t.siteName,
    description: t.metaDescription,
    alternates: {
      canonical: `/${lang}`,
      languages: { en: '/en', id: '/id', 'x-default': '/en' },
    },
    openGraph: {
      type: 'website',
      siteName: t.siteName,
      title: `${t.siteName} - ${t.tagline}`,
      description: t.metaDescription,
      locale: lang === 'id' ? 'id_ID' : 'en_US',
      alternateLocale: lang === 'id' ? 'en_US' : 'id_ID',
      url: `/${lang}`,
    },
    twitter: { card: 'summary_large_image', title: t.siteName, description: t.metaDescription },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const lang: Locale = locale
  const t = ui[lang]

  return (
    <div className="site" lang={lang}>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <header className="site-header no-print" style={{ viewTransitionName: 'site-header' }}>
        <div className="site-header__inner">
          <Link className="brand" href={`/${lang}/`} transitionTypes={['nav-back']}>
            <BrandMark />
            <span className="brand__name">{t.siteName}</span>
          </Link>
          <nav className="site-nav" aria-label={t.navHome}>
            <a href={`/${lang}/#features`}>{t.navFeatures}</a>
            <a href={`/${lang}/#faq`}>{t.navFaq}</a>
            <Link className="site-nav__cta" href={`/${lang}/invoice/`} transitionTypes={['nav-forward']}>
              {t.navCreate}
            </Link>
          </nav>
          <div className="site-header__controls">
            <LangSwitch locale={lang} />
            <ThemeToggle locale={lang} />
          </div>
        </div>
      </header>

      <main id="main" className="site-main">
        {children}
      </main>

      <footer className="site-footer no-print">
        <div className="site-footer__inner">
          <div>
            <Link className="brand" href={`/${lang}/`} transitionTypes={['nav-back']}>
              <BrandMark />
              <span className="brand__name">{t.siteName}</span>
            </Link>
            <p className="site-footer__tagline">{t.footerTagline}</p>
          </div>
          <nav className="site-footer__nav" aria-label={t.navHome}>
            <Link href={`/${lang}/`} transitionTypes={['nav-back']}>
              {t.navHome}
            </Link>
            <Link href={`/${lang}/invoice/`} transitionTypes={['nav-forward']}>
              {t.navCreate}
            </Link>
            <a href={`/${lang}/#features`}>{t.navFeatures}</a>
            <a href={`/${lang}/#faq`}>{t.navFaq}</a>
          </nav>
          <p className="site-footer__note">{t.footerBuilt}</p>
        </div>
      </footer>
    </div>
  )
}

function BrandMark() {
  return (
    <svg className="brand__mark" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 9h10M7 13h10M7 16h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="17.5" cy="7.5" r="1.4" fill="currentColor" />
    </svg>
  )
}
