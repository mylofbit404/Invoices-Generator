import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Not found' }

export default function NotFound() {
  return (
    <main className="app-page">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <p>
        <a className="btn btn--secondary" href="/en/">
          Go to home
        </a>
      </p>
    </main>
  )
}
