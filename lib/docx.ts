import type { Invoice } from './invoice'
import {
  computeTotals,
  formatDate,
  formatMoney,
  formatQty,
  invoiceLabels,
  invoiceLocale,
  lineAmount,
} from './invoice'

interface DocxResult {
  blob: Blob
  blobUrl: string
  fileName: string
}

export async function buildInvoiceDocx(invoice: Invoice, fileName: string): Promise<DocxResult> {
  const docx = await import('docx')
  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    BorderStyle,
    AlignmentType,
    HeadingLevel,
    ImageRun,
    ShadingType,
  } = docx

  const L = invoiceLabels[invoice.language]
  const locale = invoiceLocale(invoice.language)
  const totals = computeTotals(invoice)
  const money = (n: number) => formatMoney(n, invoice.currency, locale)

  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  }

  const heading = (text: string) =>
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 100 },
      children: [new TextRun({ text, bold: true, color: '0F766E' })],
    })

  const labelValue = (label: string, value: string) =>
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: `${label}: `, bold: true, size: 20 }),
        new TextRun({ text: value, size: 20 }),
      ],
    })

  const children: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = []

  // Optional logo
  if (invoice.media && invoice.media.pngBase64) {
    try {
      const data = base64ToBytes(invoice.media.pngBase64)
      const ratio = invoice.media.width > 0 ? invoice.media.height / invoice.media.width : 1
      const width = 140
      const height = Math.max(1, Math.round(width * ratio))
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [new ImageRun({ type: 'png', data, transformation: { width, height }, altText: { title: invoice.media.alt || 'logo', description: invoice.media.alt || 'logo', name: 'logo' } })],
        }),
      )
    } catch {
      // skip image
    }
  }

  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: L.invoice, bold: true, color: '0F766E' })],
    }),
    labelValue(L.invoiceNumber, invoice.invoiceNumber || ''),
    labelValue(L.issueDate, formatDate(invoice.issueDate, locale)),
    labelValue(L.dueDate, formatDate(invoice.dueDate, locale)),
    labelValue(L.currency, invoice.currency),
  )

  children.push(heading(L.from), ...partyParagraphs(invoice.from, L.taxId, Paragraph, TextRun))
  children.push(heading(L.billTo), ...partyParagraphs(invoice.to, L.taxId, Paragraph, TextRun))

  // Items table
  const cell = (text: string, opts: { bold?: boolean; alignRight?: boolean; width?: number } = {}) =>
    new TableCell({
      borders: noBorder,
      width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
      shading: opts.bold ? { type: ShadingType.CLEAR, fill: 'F1F5F4', color: 'auto' } : undefined,
      margins: { top: 60, bottom: 60, left: 80, right: 80 },
      children: [
        new Paragraph({
          alignment: opts.alignRight ? AlignmentType.RIGHT : AlignmentType.LEFT,
          children: [new TextRun({ text, bold: opts.bold ?? false, size: 20 })],
        }),
      ],
    })

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      cell(L.description, { bold: true, width: 46 }),
      cell(L.qty, { bold: true, alignRight: true, width: 12 }),
      cell(L.unitPrice, { bold: true, alignRight: true, width: 21 }),
      cell(L.amount, { bold: true, alignRight: true, width: 21 }),
    ],
  })

  const bodyRows =
    invoice.items.length === 0
      ? [
          new TableRow({
            children: [cell(L.noItems, { width: 46 }), cell('', { width: 12 }), cell('', { width: 21 }), cell('', { width: 21 })],
          }),
        ]
      : invoice.items.map(
          (item) =>
            new TableRow({
              children: [
                cell(item.description || '', { width: 46 }),
                cell(formatQty(item.quantity, locale), { alignRight: true, width: 12 }),
                cell(money(item.unitPrice), { alignRight: true, width: 21 }),
                cell(money(lineAmount(item)), { alignRight: true, width: 21 }),
              ],
            }),
        )

  children.push(
    new Paragraph({ spacing: { before: 120, after: 60 }, children: [] }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: noBorder,
      rows: [headerRow, ...bodyRows],
    }),
  )

  // Totals
  children.push(
    new Paragraph({ spacing: { before: 160, after: 40 }, children: [] }),
    totalRow(L.subtotal, money(totals.subtotal), false, Paragraph, TextRun),
    totalRow(L.discount, `-${money(totals.discount)}`, false, Paragraph, TextRun),
    totalRow(`${L.tax} (${invoice.taxRate || 0}%)`, money(totals.tax), false, Paragraph, TextRun),
    totalRow(L.total, money(totals.total), true, Paragraph, TextRun),
  )

  if (invoice.notes.trim()) {
    children.push(heading(L.notes), new Paragraph({ children: [new TextRun({ text: invoice.notes, size: 20 })] }))
  }
  if (invoice.terms.trim()) {
    children.push(heading(L.terms), new Paragraph({ children: [new TextRun({ text: invoice.terms, size: 20 })] }))
  }

  children.push(
    new Paragraph({
      spacing: { before: 240 },
      children: [new TextRun({ text: L.generated, italics: true, size: 16, color: '6B6B6B' })],
    }),
  )

  const doc = new Document({
    creator: invoice.from.name || 'Invoices Generator',
    title: `${L.invoice} ${invoice.invoiceNumber || ''}`.trim(),
    description: L.invoice,
    sections: [{ children }],
  })

  const blob = await Packer.toBlob(doc)
  const blobUrl = URL.createObjectURL(blob)
  return { blob, blobUrl, fileName }
}

function totalRow(
  label: string,
  value: string,
  bold: boolean,
  Paragraph: typeof import('docx').Paragraph,
  TextRun: typeof import('docx').TextRun,
) {
  return new Paragraph({
    alignment: 'right' as const,
    spacing: { after: 40 },
    children: [
      new TextRun({ text: `${label}  `, bold, size: bold ? 22 : 20, color: bold ? '0F766E' : '1A1A1A' }),
      new TextRun({ text: value, bold, size: bold ? 22 : 20, color: bold ? '0F766E' : '1A1A1A' }),
    ],
  })
}

function partyParagraphs(
  party: Invoice['from'],
  taxIdLabel: string,
  Paragraph: typeof import('docx').Paragraph,
  TextRun: typeof import('docx').TextRun,
) {
  const lines: string[] = []
  if (party.name) lines.push(party.name)
  if (party.company && party.company !== party.name) lines.push(party.company)
  if (party.address) lines.push(...party.address.split('\n').map((s) => s.trim()).filter(Boolean))
  if (party.email) lines.push(party.email)
  if (party.phone) lines.push(party.phone)
  if (party.taxId) lines.push(`${taxIdLabel}: ${party.taxId}`)
  if (lines.length === 0) return [new Paragraph({ children: [new TextRun({ text: '', size: 20 })] })]
  return lines.map((line) => new Paragraph({ spacing: { after: 20 }, children: [new TextRun({ text: line, size: 20 })] }))
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64)
  const len = binary.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}
