import type { Invoice } from './invoice'

const KEY = 'invoices-generator:draft'
const VERSION = 1

interface StoredDraft {
  version: number
  invoice: Invoice
}

export function saveDraft(invoice: Invoice): boolean {
  try {
    const payload: StoredDraft = { version: VERSION, invoice }
    window.localStorage.setItem(KEY, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}

export function loadDraft(): Invoice | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredDraft>
    if (!parsed || parsed.version !== VERSION || !parsed.invoice) return null
    return normalizeInvoice(parsed.invoice)
  } catch {
    return null
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

function normalizeInvoice(value: unknown): Invoice | null {
  if (typeof value !== 'object' || value === null) return null
  const v = value as Partial<Invoice>
  if (!Array.isArray(v.items)) return null
  // Best-effort shape check; the app always renders defensively.
  return v as Invoice
}
