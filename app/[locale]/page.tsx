import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'
import { isLocale, ui, type Locale } from '@/lib/i18n'
import { Reveal } from '@/components/reveal'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://invoices-generator.example.com'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const lang: Locale = locale
  const t = ui[lang]
  const base = `${SITE}/${lang}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${base}#website`,
        url: base,
        name: t.siteName,
        description: t.metaDescription,
        inLanguage: lang === 'id' ? 'id-ID' : 'en-US',
        potentialAction: { '@type': 'SearchAction', target: `${SITE}/${lang}/invoice/`, 'query-input': 'required name=search_term_string' },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${base}#app`,
        name: t.siteName,
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Invoicing',
        operatingSystem: 'Any (web browser)',
        browserRequirements: 'Requires JavaScript. Works offline after first load.',
        softwareVersion: '1.0.0',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        isAccessibleForFree: true,
        featureList: ['Live invoice preview', 'Export PDF', 'Export DOCX (Word)', 'Print invoice', 'Optional image / logo upload', 'English and Indonesian', 'Light and dark theme', 'No backend, no tracking'],
        inLanguage: [lang === 'id' ? 'id-ID' : 'en-US', lang === 'id' ? 'en-US' : 'id-ID'],
        url: `${base}/invoice/`,
      },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.navHome, item: base }] },
      { '@type': 'FAQPage', mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  }

  const features = [
    { key: 'outputs', title: t.outputsTitle, body: t.outputsBody },
    { key: 'privacy', title: t.privacyTitle, body: t.privacyBody },
    { key: 'languages', title: t.languagesTitle, body: t.languagesBody },
    { key: 'themes', title: t.themesTitle, body: t.themesBody },
    { key: 'a11y', title: t.accessibilityTitle, body: t.accessibilityBody },
    { key: 'fast', title: t.heroTitle, body: t.heroNote },
  ]

  const steps =
    lang === 'id'
      ? [
          { title: 'Isi detail', body: 'Tambahkan info bisnis, pelanggan, dan rincian item.' },
          { title: 'Pratinjau langsung', body: 'Lihat faktur diperbarui langsung dalam tampilan Docs atau PDF.' },
          { title: 'Ekspor atau cetak', body: 'Unduh PDF atau DOCX, atau cetak. Tidak ada yang diunggah.' },
        ]
      : [
          { title: 'Enter details', body: 'Add your business info, customer, and line items.' },
          { title: 'Live preview', body: 'Watch the invoice update live in Docs or PDF view.' },
          { title: 'Export or print', body: 'Download PDF or DOCX, or print. Nothing is uploaded.' },
        ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <ViewTransition
        enter={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
        exit={{ 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'none' }}
        default="none"
      >
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__inner">
            <p className="eyebrow">{t.heroEyebrow}</p>
            <h1 id="hero-title" className="hero__title">
              {t.heroTitle}
            </h1>
            <p className="hero__subtitle">{t.heroSubtitle}</p>
            <div className="hero__cta">
              <Link className="btn btn--primary btn--lg" href={`/${lang}/invoice/`} transitionTypes={['nav-forward']}>
                {t.heroCtaPrimary}
              </Link>
              <a className="btn btn--secondary btn--lg" href="#features">
                {t.heroCtaSecondary}
              </a>
            </div>
            <p className="hero__note">{t.heroNote}</p>
          </div>
        </section>

        <Reveal className="section" >
          <section id="features" aria-labelledby="features-title">
            <div className="section__inner">
              <h2 id="features-title" className="section__title">
                {t.featuresTitle}
              </h2>
              <p className="section__subtitle">{t.featuresSubtitle}</p>
              <ul className="feature-grid" role="list">
                {features.map((f) => (
                  <li className="feature" key={f.key}>
                    <h3 className="feature__title">{f.title}</h3>
                    <p className="feature__body">{f.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </Reveal>

        <Reveal className="section section--alt">
          <section id="how" aria-labelledby="how-title">
            <div className="section__inner">
              <h2 id="how-title" className="section__title">
                {t.howTitle}
              </h2>
              <p className="section__subtitle">{t.howSubtitle}</p>
              <ol className="steps" role="list">
                {steps.map((s, i) => (
                  <li className="step" key={s.title}>
                    <span className="step__num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="step__title">{s.title}</h3>
                      <p className="step__body">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="section__cta">
                <Link className="btn btn--primary" href={`/${lang}/invoice/`} transitionTypes={['nav-forward']}>
                  {t.heroCtaPrimary}
                </Link>
              </p>
            </div>
          </section>
        </Reveal>

        <Reveal className="section">
          <section id="faq" aria-labelledby="faq-title">
            <div className="section__inner section__inner--narrow">
              <h2 id="faq-title" className="section__title">
                {t.faqTitle}
              </h2>
              <div className="faq">
                {t.faq.map((f, i) => (
                  <details className="faq__item" key={i}>
                    <summary className="faq__q">{f.q}</summary>
                    <p className="faq__a">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </Reveal>
      </ViewTransition>
    </>
  )
}
