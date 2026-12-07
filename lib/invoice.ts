export type InvoiceLanguage = 'en' | 'id'
export type DiscountType = 'amount' | 'percent'
export type PreviewMode = 'preview-only' | 'preview-export' | 'preview-print'
export type ResultView = 'docs' | 'pdf'

export interface Party {
  name: string
  company: string
  email: string
  phone: string
  address: string
  taxId: string
}

export interface LineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
}

export interface InvoiceMedia {
  /** re-encoded PNG data URL, safe to render + embed */
  dataUrl: string
  /** original file name (for display only, never used as a path) */
  name: string
  alt: string
  mime: string
  width: number
  height: number
  /** re-encoded PNG base64 payload (no data: prefix) for PDF/DOCX embedding; empty if unavailable */
  pngBase64: string
}

export interface Invoice {
  invoiceNumber: string
  issueDate: string
  dueDate: string
  currency: string
  language: InvoiceLanguage
  from: Party
  to: Party
  items: LineItem[]
  taxRate: number
  discountType: DiscountType
  discountValue: number
  notes: string
  terms: string
  media: InvoiceMedia | null
  mode: PreviewMode
  resultView: ResultView
}

interface InvoiceTotals {
  subtotal: number
  discount: number
  taxable: number
  tax: number
  total: number
}

export const SUPPORTED_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'CNY',
  'AUD',
  'CAD',
  'CHF',
  'IDR',
  'SGD',
  'MYR',
  'THB',
  'PHP',
  'INR',
] as const

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function emptyParty(): Party {
  return { name: '', company: '', email: '', phone: '', address: '', taxId: '' }
}

export function emptyLineItem(): LineItem {
  return { id: newId(), description: '', quantity: 1, unitPrice: 0 }
}

export function createEmptyInvoice(language: InvoiceLanguage = 'en'): Invoice {
  const currency = language === 'id' ? 'IDR' : 'USD'
  const today = new Date()
  const due = new Date(today)
  due.setDate(due.getDate() + 14)
  return {
    invoiceNumber: nextInvoiceNumber(today),
    issueDate: toISODate(today),
    dueDate: toISODate(due),
    currency,
    language,
    from: emptyParty(),
    to: emptyParty(),
    items: [emptyLineItem()],
    taxRate: 0,
    discountType: 'amount',
    discountValue: 0,
    notes: '',
    terms: '',
    media: null,
    mode: 'preview-export',
    resultView: 'docs',
  }
}

function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function nextInvoiceNumber(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `INV-${y}${m}${day}-${rand}`
}

export function sanitizeNumber(value: number): number {
  if (!Number.isFinite(value)) return 0
  return value
}

export function lineAmount(item: LineItem): number {
  return sanitizeNumber(item.quantity) * sanitizeNumber(item.unitPrice)
}

export function computeTotals(invoice: Invoice): InvoiceTotals {
  const subtotal = invoice.items.reduce((sum, item) => sum + lineAmount(item), 0)
  const discountRaw =
    invoice.discountType === 'percent'
      ? (subtotal * sanitizeNumber(invoice.discountValue)) / 100
      : sanitizeNumber(invoice.discountValue)
  const discount = clamp(discountRaw, 0, subtotal)
  const taxable = Math.max(0, subtotal - discount)
  const tax = (taxable * sanitizeNumber(invoice.taxRate)) / 100
  const total = taxable + tax
  return { subtotal, discount, taxable, tax, total }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

const formatterCache = new Map<string, Intl.NumberFormat>()

function currencyFormatter(locale: string, currency: string): Intl.NumberFormat {
  const key = `${locale}::${currency}`
  let fmt = formatterCache.get(key)
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: isSupportedCurrency(currency) ? currency : 'USD',
      maximumFractionDigits: 2,
    })
    formatterCache.set(key, fmt)
  }
  return fmt
}

const numberFormatterCache = new Map<string, Intl.NumberFormat>()

function numberFormatter(locale: string): Intl.NumberFormat {
  let fmt = numberFormatterCache.get(locale)
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
    numberFormatterCache.set(locale, fmt)
  }
  return fmt
}

const dateFormatterCache = new Map<string, Intl.DateTimeFormat>()

function dateFormatter(locale: string): Intl.DateTimeFormat {
  let fmt = dateFormatterCache.get(locale)
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' })
    dateFormatterCache.set(locale, fmt)
  }
  return fmt
}

export function formatQty(qty: number, locale: string): string {
  return numberFormatter(locale).format(sanitizeNumber(qty))
}

function isSupportedCurrency(value: string): boolean {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
}

export function formatMoney(amount: number, currency: string, locale: string): string {
  return currencyFormatter(locale, currency).format(sanitizeNumber(amount))
}

export function formatDate(iso: string, locale: string): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map((part) => Number.parseInt(part, 10))
  if (!y || !m || !d) return iso
  const date = new Date(y, m - 1, d)
  if (Number.isNaN(date.getTime())) return iso
  return dateFormatter(locale).format(date)
}

export function invoiceLocale(language: InvoiceLanguage): string {
  return language === 'id' ? 'id-ID' : 'en-US'
}

/** Strip path separators + dangerous characters for safe download filenames. */
export function safeFileName(name: string, fallback = 'invoice'): string {
  const cleaned = name
    .normalize('NFKD')
    .replace(/[^\w.\-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.\-]+|[.\-]+$/g, '')
    .slice(0, 80)
  return cleaned.length > 0 ? cleaned : fallback
}

export function invoiceFileBase(invoice: Invoice): string {
  const num = safeFileName(invoice.invoiceNumber, 'invoice')
  return num
}

/** Labels rendered on the document, localized to invoice language. */
export interface InvoiceLabels {
  invoice: string
  invoiceNumber: string
  issueDate: string
  dueDate: string
  from: string
  billTo: string
  qty: string
  description: string
  unitPrice: string
  amount: string
  subtotal: string
  discount: string
  tax: string
  total: string
  notes: string
  terms: string
  taxId: string
  currency: string
  noItems: string
  generated: string
  taxRate: string
}

export const invoiceLabels: Record<InvoiceLanguage, InvoiceLabels> = {
  en: {
    invoice: 'Invoice',
    invoiceNumber: 'Invoice number',
    issueDate: 'Issue date',
    dueDate: 'Due date',
    from: 'From',
    billTo: 'Bill to',
    qty: 'Qty',
    description: 'Description',
    unitPrice: 'Unit price',
    amount: 'Amount',
    subtotal: 'Subtotal',
    discount: 'Discount',
    tax: 'Tax',
    total: 'Total',
    notes: 'Notes',
    terms: 'Terms',
    taxId: 'Tax ID',
    currency: 'Currency',
    noItems: 'No line items added yet.',
    generated: 'Generated with Invoices Generator',
    taxRate: 'Tax rate',
  },
  id: {
    invoice: 'Faktur',
    invoiceNumber: 'Nomor faktur',
    issueDate: 'Tanggal terbit',
    dueDate: 'Tanggal jatuh tempo',
    from: 'Dari',
    billTo: 'Tagih ke',
    qty: 'Jml',
    description: 'Deskripsi',
    unitPrice: 'Harga satuan',
    amount: 'Jumlah',
    subtotal: 'Subtotal',
    discount: 'Diskon',
    tax: 'Pajak',
    total: 'Total',
    notes: 'Catatan',
    terms: 'Ketentuan',
    taxId: 'NPWP / ID pajak',
    currency: 'Mata uang',
    noItems: 'Belum ada rincian item.',
    generated: 'Dibuat dengan Invoices Generator',
    taxRate: 'Tarif pajak',
  },
}
