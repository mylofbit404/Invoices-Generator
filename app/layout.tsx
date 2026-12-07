import type { Metadata, Viewport } from 'next'
import { isLocale } from '@/lib/i18n'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://invoices-generator.example.com'),
  title: {
    default: 'Invoices Generator',
    template: '%s - Invoices Generator',
  },
  applicationName: 'Invoices Generator',
  authors: [{ name: 'Invoices Generator' }],
  creator: 'Invoices Generator',
  publisher: 'Invoices Generator',
  formatDetection: { email: false, address: false, telephone: false },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }] },
  manifest: '/manifest.webmanifest',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0d0d0f' },
  ],
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale?: string }>
}) {
  const resolved = await params
  const locale = resolved.locale
  const lang = locale && isLocale(locale) ? locale : 'en'
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script src="/theme-init.js" />
      </head>
      <body>{children}</body>
    </html>
  )
}
