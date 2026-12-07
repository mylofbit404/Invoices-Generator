import type { Invoice } from './invoice'
import {
  computeTotals,
  formatDate,
  formatMoney,
  invoiceLabels,
  invoiceLocale,
  formatQty,
  lineAmount,
} from './invoice'

interface PdfResult {
  bytes: Uint8Array
  blobUrl: string
  fileName: string
}

const PAGE = { width: 595.28, height: 841.89 } // A4 points
const MARGIN = 48
const INK = rgb01(0.1, 0.1, 0.12)
const MUTED = rgb01(0.42, 0.42, 0.46)
const ACCENT = rgb01(0.06, 0.45, 0.42)
const BORDER = rgb01(0.8, 0.8, 0.82)

function rgb01(r: number, g: number, b: number) {
  return { r, g, b }
}

export async function buildInvoicePdf(invoice: Invoice, fileName: string): Promise<PdfResult> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')

  const doc = await PDFDocument.create()
  doc.setTitle(`${invoiceLabels[invoice.language].invoice} ${invoice.invoiceNumber || ''}`.trim())
  doc.setAuthor(invoice.from.name || 'Invoices Generator')
  doc.setCreator('Invoices Generator')
  doc.setProducer('Invoices Generator')
  doc.setSubject(invoiceLabels[invoice.language].invoice)

  const font = await doc.embedFont(StandardFonts.Helvetica)
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold)

  const ink = rgb(INK.r, INK.g, INK.b)
  const muted = rgb(MUTED.r, MUTED.g, MUTED.b)
  const accent = rgb(ACCENT.r, ACCENT.g, ACCENT.b)
  const border = rgb(BORDER.r, BORDER.g, BORDER.b)

  const L = invoiceLabels[invoice.language]
  const locale = invoiceLocale(invoice.language)
  const totals = computeTotals(invoice)
  const money = (n: number) => formatMoney(n, invoice.currency, locale)

  let page = doc.addPage([PAGE.width, PAGE.height])
  const contentWidth = PAGE.width - MARGIN * 2
  let y = PAGE.height - MARGIN

  const ensureSpace = (needed: number) => {
    if (y - needed < MARGIN) {
      page = doc.addPage([PAGE.width, PAGE.height])
      y = PAGE.height - MARGIN
    }
  }

  const drawText = (
    text: string,
    opts: { x: number; y: number; size?: number; bold?: boolean; color?: ReturnType<typeof rgb>; maxWidth?: number },
  ) => {
    const safe = sanitizePdfText(text)
    if (!safe) return
    page.drawText(safe, {
      x: opts.x,
      y: opts.y,
      size: opts.size ?? 10,
      font: opts.bold ? fontBold : font,
      color: opts.color ?? ink,
      maxWidth: opts.maxWidth,
    })
  }

  // Optional embedded image (re-encoded PNG).
  let logoDrawn = false
  if (invoice.media && invoice.media.pngBase64) {
    try {
      const png = await doc.embedPng(base64ToBytes(invoice.media.pngBase64))
      const maxW = 110
      const maxH = 56
      const scale = Math.min(maxW / png.width, maxH / png.height, 1)
      const w = png.width * scale
      const h = png.height * scale
      page.drawImage(png, { x: MARGIN, y: y - h, width: w, height: h })
      logoDrawn = true
    } catch {
      logoDrawn = false
    }
  }

  const headerX = logoDrawn ? MARGIN + 124 : MARGIN

  // Title
  drawText(L.invoice, { x: headerX, y: y - 14, size: 22, bold: true, color: accent })
  // Invoice number on the right
  const numText = invoice.invoiceNumber || ''
  const numWidth = fontBold.widthOfTextAtSize(sanitizePdfText(numText), 11)
  drawText(numText, { x: PAGE.width - MARGIN - numWidth, y: y - 12, size: 11, bold: true })
  drawText(`${L.invoiceNumber}`, { x: PAGE.width - MARGIN - numWidth, y: y - 24, size: 8, color: muted })

  y -= logoDrawn ? 70 : 40

  // Date meta
  drawText(`${L.issueDate}: ${formatDate(invoice.issueDate, locale)}`, { x: headerX, y, size: 9, color: muted })
  const dueLabel = `${L.dueDate}: ${formatDate(invoice.dueDate, locale)}`
  const dueWidth = font.widthOfTextAtSize(sanitizePdfText(dueLabel), 9)
  drawText(dueLabel, { x: PAGE.width - MARGIN - dueWidth, y, size: 9, color: muted })
  y -= 22

  // From / Bill to columns
  const colWidth = (contentWidth - 24) / 2
  const rightX = MARGIN + colWidth + 24

  drawText(L.from, { x: MARGIN, y, size: 9, bold: true, color: accent })
  drawText(L.billTo, { x: rightX, y, size: 9, bold: true, color: accent })
  y -= 13

  const fromLines = partyLines(invoice.from, L)
  const toLines = partyLines(invoice.to, L)
  const maxLines = Math.max(fromLines.length, toLines.length, 1)
  for (let i = 0; i < maxLines; i++) {
    drawText(fromLines[i] ?? '', { x: MARGIN, y, size: 9, maxWidth: colWidth })
    drawText(toLines[i] ?? '', { x: rightX, y, size: 9, maxWidth: colWidth })
    y -= 12
  }
  y -= 10

  // Table header
  ensureSpace(40)
  const tableTop = y
  const cols = {
    descX: MARGIN,
    qtyX: MARGIN + contentWidth - 150,
    priceX: MARGIN + contentWidth - 105,
    amountX: MARGIN + contentWidth - 55,
  }
  drawText(L.description, { x: cols.descX, y: tableTop, size: 8, bold: true, color: muted })
  drawText(L.qty, { x: cols.qtyX, y: tableTop, size: 8, bold: true, color: muted })
  drawText(L.unitPrice, { x: cols.priceX, y: tableTop, size: 8, bold: true, color: muted })
  drawText(L.amount, { x: cols.amountX, y: tableTop, size: 8, bold: true, color: muted })
  y = tableTop - 6
  page.drawLine({
    start: { x: MARGIN, y },
    end: { x: PAGE.width - MARGIN, y },
    thickness: 0.75,
    color: border,
  })
  y -= 12

  if (invoice.items.length === 0) {
    drawText(L.noItems, { x: MARGIN, y, size: 9, color: muted })
    y -= 14
  } else {
    for (const item of invoice.items) {
      ensureSpace(18)
      const desc = item.description || ''
      drawText(desc, { x: cols.descX, y, size: 9, maxWidth: cols.qtyX - cols.descX - 8 })
      drawText(formatQty(item.quantity, locale), { x: cols.qtyX, y, size: 9 })
      drawText(money(item.unitPrice), { x: cols.priceX, y, size: 9 })
      drawText(money(lineAmount(item)), { x: cols.amountX, y, size: 9 })
      y -= 14
      page.drawLine({
        start: { x: MARGIN, y: y + 4 },
        end: { x: PAGE.width - MARGIN, y: y + 4 },
        thickness: 0.4,
        color: border,
      })
    }
  }

  // Totals
  y -= 8
  const totalsRows: [string, string][] = [
    [L.subtotal, money(totals.subtotal)],
    [L.discount, `-${money(totals.discount)}`],
    [`${L.tax} (${invoice.taxRate || 0}%)`, money(totals.tax)],
  ]
  const totalsX = PAGE.width - MARGIN - 200
  for (const [label, value] of totalsRows) {
    ensureSpace(16)
    drawText(label, { x: totalsX, y, size: 9, color: muted })
    const vw = font.widthOfTextAtSize(sanitizePdfText(value), 9)
    drawText(value, { x: PAGE.width - MARGIN - vw, y, size: 9 })
    y -= 13
  }
  ensureSpace(20)
  y -= 4
  page.drawLine({ start: { x: totalsX, y: y + 10 }, end: { x: PAGE.width - MARGIN, y: y + 10 }, thickness: 0.75, color: border })
  drawText(L.total, { x: totalsX, y, size: 11, bold: true, color: accent })
  const totalValue = money(totals.total)
  const tw = fontBold.widthOfTextAtSize(sanitizePdfText(totalValue), 11)
  drawText(totalValue, { x: PAGE.width - MARGIN - tw, y, size: 11, bold: true, color: accent })
  y -= 24

  // Currency note
  drawText(`${L.currency}: ${invoice.currency}`, { x: totalsX, y, size: 8, color: muted })
  y -= 20

  // Notes + terms
  if (invoice.notes.trim()) {
    y = drawSection(L.notes, invoice.notes)
  }
  if (invoice.terms.trim()) {
    y = drawSection(L.terms, invoice.terms)
  }

  function drawSection(heading: string, body: string): number {
    let cursor = y
    const lines = wrapText(sanitizePdfText(body), font, 9, contentWidth)
    const needed = 16 + lines.length * 12 + 8
    if (cursor - needed < MARGIN) {
      page = doc.addPage([PAGE.width, PAGE.height])
      cursor = PAGE.height - MARGIN
    }
    drawText(heading, { x: MARGIN, y: cursor, size: 9, bold: true })
    cursor -= 12
    for (const line of lines) {
      if (cursor < MARGIN + 12) {
        page = doc.addPage([PAGE.width, PAGE.height])
        cursor = PAGE.height - MARGIN
      }
      drawText(line, { x: MARGIN, y: cursor, size: 9 })
      cursor -= 12
    }
    return cursor - 8
  }

  // Footer generated note
  ensureSpace(16)
  drawText(L.generated, { x: MARGIN, y: MARGIN - 10, size: 8, color: muted })

  const bytes = await doc.save()
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
  const blobUrl = URL.createObjectURL(blob)
  return { bytes, blobUrl, fileName }
}

function partyLines(party: Invoice['from'], L: { taxId: string }): string[] {
  const lines: string[] = []
  if (party.name) lines.push(party.name)
  if (party.company && party.company !== party.name) lines.push(party.company)
  if (party.address) lines.push(...party.address.split('\n').map((s) => s.trim()).filter(Boolean))
  if (party.email) lines.push(party.email)
  if (party.phone) lines.push(party.phone)
  if (party.taxId) lines.push(`${L.taxId}: ${party.taxId}`)
  return lines
}

function sanitizePdfText(text: string): string {
  // pdf-lib standard fonts are WinAnsi; strip unsupported glyphs to avoid throw.
  return (text ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2026]/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '')
    .trim()
}

function wrapText(text: string, font: import('pdf-lib').PDFFont, size: number, maxWidth: number): string[] {
  const out: string[] = []
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    let line = ''
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(test, size) > maxWidth && line) {
        out.push(line)
        line = word
      } else {
        line = test
      }
    }
    out.push(line)
  }
  return out
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64)
  const len = binary.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}
