import { defaultLocale } from '@/lib/i18n'

export default function RootPage() {
  const target = `/${defaultLocale}/`
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <meta name="robots" content="noindex" />
      <p style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        Redirecting to <a href={target}>{target}</a>.
      </p>
    </>
  )
}
