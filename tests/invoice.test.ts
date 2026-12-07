import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeTotals,
  createEmptyInvoice,
  formatDate,
  formatMoney,
  formatQty,
  invoiceLabels,
  invoiceLocale,
  lineAmount,
  safeFileName,
  sanitizeNumber,
  SUPPORTED_CURRENCIES,
  type Invoice,
} from '../lib/invoice.ts'

function baseInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    ...createEmptyInvoice('en'),
    invoiceNumber: 'INV-1',
    issueDate: '2026-12-04',
    dueDate: '2026-12-18',
    currency: 'USD',
    items: [{ id: 'a', description: 'Work', quantity: 2, unitPrice: 100 }],
    taxRate: 10,
    discountType: 'amount',
    discountValue: 0,
    ...overrides,
  }
}

test('lineAmount multiplies qty * unitPrice', () => {
  assert.equal(lineAmount({ id: 'a', description: '', quantity: 3, unitPrice: 12.5 }), 37.5)
})

test('lineAmount sanitizes non-finite', () => {
  assert.equal(lineAmount({ id: 'a', description: '', quantity: Number.NaN, unitPrice: 10 }), 0)
})

test('computeTotals subtotal + tax', () => {
  const t = computeTotals(baseInvoice())
  assert.equal(t.subtotal, 200)
  assert.equal(t.discount, 0)
  assert.equal(t.taxable, 200)
  assert.equal(t.tax, 20)
  assert.equal(t.total, 220)
})

test('computeTotals amount discount', () => {
  const t = computeTotals(baseInvoice({ discountType: 'amount', discountValue: 50 }))
  assert.equal(t.discount, 50)
  assert.equal(t.taxable, 150)
  assert.equal(t.tax, 15)
  assert.equal(t.total, 165)
})

test('computeTotals percent discount', () => {
  const t = computeTotals(baseInvoice({ discountType: 'percent', discountValue: 10 }))
  assert.equal(t.discount, 20)
  assert.equal(t.taxable, 180)
  assert.equal(t.tax, 18)
  assert.equal(t.total, 198)
})

test('discount clamped to subtotal', () => {
  const t = computeTotals(baseInvoice({ discountType: 'amount', discountValue: 99999 }))
  assert.equal(t.discount, 200)
  assert.equal(t.taxable, 0)
  assert.equal(t.total, 0)
})

test('empty items -> zero totals', () => {
  const t = computeTotals(baseInvoice({ items: [], taxRate: 11 }))
  assert.equal(t.subtotal, 0)
  assert.equal(t.tax, 0)
  assert.equal(t.total, 0)
})

test('sanitizeNumber', () => {
  assert.equal(sanitizeNumber(Number.NaN), 0)
  assert.equal(sanitizeNumber(Number.POSITIVE_INFINITY), 0)
  assert.equal(sanitizeNumber(3.14), 3.14)
})

test('safeFileName strips path separators + dangerous chars', () => {
  assert.equal(safeFileName('../../etc/passwd'), 'etc-passwd')
  assert.equal(safeFileName('a/b\\c:d*e?f"g<h>i|j'), 'a-b-c-d-e-f-g-h-i-j')
  assert.equal(safeFileName('   '), 'invoice')
  assert.equal(safeFileName('INV-2026-001'), 'INV-2026-001')
  assert.ok(!safeFileName('a/b').includes('/'))
  assert.ok(!safeFileName('a\\b').includes('\\'))
})

test('formatDate safe', () => {
  assert.equal(formatDate('', 'en-US'), '')
  assert.equal(formatDate('not-a-date', 'en-US'), 'not-a-date')
  assert.ok(formatDate('2026-12-04', 'en-US').length > 0)
})

test('formatMoney uses currency + locale, fallback USD', () => {
  assert.ok(formatMoney(1000, 'IDR', 'id-ID').length > 0)
  assert.ok(formatMoney(1000, 'XXX-not-real', 'en-US').length > 0)
})

test('formatQty', () => {
  assert.equal(formatQty(2, 'en-US'), '2')
  assert.equal(formatQty(Number.NaN, 'en-US'), '0')
})

test('invoiceLocale', () => {
  assert.equal(invoiceLocale('id'), 'id-ID')
  assert.equal(invoiceLocale('en'), 'en-US')
})

test('invoiceLabels en + id complete', () => {
  const keys = Object.keys(invoiceLabels.en).sort()
  assert.deepEqual(Object.keys(invoiceLabels.id).sort(), keys)
  assert.ok(keys.length > 10)
})

test('supported currencies non-empty + IDR + USD', () => {
  assert.ok(SUPPORTED_CURRENCIES.includes('USD'))
  assert.ok(SUPPORTED_CURRENCIES.includes('IDR'))
  assert.ok(SUPPORTED_CURRENCIES.length >= 10)
})

test('createEmptyInvoice language', () => {
  const id = createEmptyInvoice('id')
  assert.equal(id.language, 'id')
  assert.equal(id.currency, 'IDR')
  assert.equal(id.items.length, 1)
  assert.equal(id.media, null)
})
