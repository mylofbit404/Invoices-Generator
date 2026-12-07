import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'
import { isLocale, ui, type Locale } from '@/lib/i18n'
import { InvoiceGenerator } from '@/components/invoice-generator'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const lang: Locale = isLocale(locale) ? locale : 'en'
  const t = ui[lang]
  return {
    title: t.appTitle,
    description: t.appSubtitle,
    alternates: { canonical: `/${lang}/invoice/`, languages: { en: '/en/invoice/', id: '/id/invoice/', 'x-default': '/en/invoice/' } },
  }
}

export default async function InvoicePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const lang: Locale = locale
  const t = ui[lang]

  return (
    <div className="app-page">
      <header className="app-page__header no-print">
        <div>
          <h1 className="app-page__title">{t.appTitle}</h1>
          <p className="app-page__subtitle">{t.appSubtitle}</p>
        </div>
        <Link className="btn btn--ghost" href={`/${lang}/`} transitionTypes={['nav-back']}>
          {t.appBackHome}
        </Link>
      </header>
      <ViewTransition enter="fade-in" exit="fade-out" default="none">
        <InvoiceGenerator locale={lang} />
      </ViewTransition>
    </div>
  )
}
