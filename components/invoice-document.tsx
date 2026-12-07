import type { Invoice, InvoiceLabels } from '@/lib/invoice'
import { computeTotals, formatDate, formatMoney, formatQty, invoiceLocale, lineAmount } from '@/lib/invoice'

interface InvoiceDocumentProps {
  invoice: Invoice
  labels: InvoiceLabels
  id?: string
  className?: string
}

export function InvoiceDocument({ invoice, labels: L, id, className }: InvoiceDocumentProps) {
  const totals = computeTotals(invoice)
  const locale = invoiceLocale(invoice.language)
  const money = (n: number) => formatMoney(n, invoice.currency, locale)
  const hasFrom = partyHasData(invoice.from)
  const hasTo = partyHasData(invoice.to)

  return (
    <article className={['invoice-doc', className].filter(Boolean).join(' ')} id={id} aria-label={`${L.invoice} ${invoice.invoiceNumber || ''}`.trim()}>
      <header className="invoice-doc__header">
        <div className="invoice-doc__brand">
          {invoice.media ? (
            <img
              className="invoice-doc__logo"
              src={invoice.media.dataUrl}
              alt={invoice.media.alt || invoice.from.name || L.invoice}
              width={invoice.media.width}
              height={invoice.media.height}
            />
          ) : (
            <span className="invoice-doc__logo invoice-doc__logo--empty" aria-hidden="true" />
          )}
          <div className="invoice-doc__brand-text">
            <p className="invoice-doc__eyebrow">{L.invoice}</p>
            <h2 className="invoice-doc__title">{invoice.from.name || invoice.from.company || L.invoice}</h2>
          </div>
        </div>
        <dl className="invoice-doc__meta">
          <div>
            <dt>{L.invoiceNumber}</dt>
            <dd>{invoice.invoiceNumber || '-'}</dd>
          </div>
          <div>
            <dt>{L.issueDate}</dt>
            <dd>{formatDate(invoice.issueDate, locale) || '-'}</dd>
          </div>
          <div>
            <dt>{L.dueDate}</dt>
            <dd>{formatDate(invoice.dueDate, locale) || '-'}</dd>
          </div>
          <div>
            <dt>{L.currency}</dt>
            <dd>{invoice.currency}</dd>
          </div>
        </dl>
      </header>

      <section className="invoice-doc__parties" aria-label={`${L.from} / ${L.billTo}`}>
        <div className="invoice-doc__party">
          <h3 className="invoice-doc__party-label">{L.from}</h3>
          {hasFrom ? renderParty(invoice.from, L) : <p className="invoice-doc__muted">-</p>}
        </div>
        <div className="invoice-doc__party">
          <h3 className="invoice-doc__party-label">{L.billTo}</h3>
          {hasTo ? renderParty(invoice.to, L) : <p className="invoice-doc__muted">-</p>}
        </div>
      </section>

      <table className="invoice-doc__table">
        <caption className="sr-only">{L.description}</caption>
        <thead>
          <tr>
            <th scope="col">{L.description}</th>
            <th scope="col" className="num">
              {L.qty}
            </th>
            <th scope="col" className="num">
              {L.unitPrice}
            </th>
            <th scope="col" className="num">
              {L.amount}
            </th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.length === 0 ? (
            <tr>
              <td colSpan={4} className="invoice-doc__muted">
                {L.noItems}
              </td>
            </tr>
          ) : (
            invoice.items.map((item) => (
              <tr key={item.id}>
                <td>{item.description || <span className="invoice-doc__muted">-</span>}</td>
                <td className="num">{formatQty(item.quantity, locale)}</td>
                <td className="num">{money(item.unitPrice)}</td>
                <td className="num">{money(lineAmount(item))}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <section className="invoice-doc__totals" aria-label={L.total}>
        <dl className="invoice-doc__totals-list">
          <div>
            <dt>{L.subtotal}</dt>
            <dd className="num">{money(totals.subtotal)}</dd>
          </div>
          <div>
            <dt>{L.discount}</dt>
            <dd className="num">-{money(totals.discount)}</dd>
          </div>
          <div>
            <dt>
              {L.tax} ({invoice.taxRate || 0}%)
            </dt>
            <dd className="num">{money(totals.tax)}</dd>
          </div>
          <div className="invoice-doc__totals-total">
            <dt>{L.total}</dt>
            <dd className="num">{money(totals.total)}</dd>
          </div>
        </dl>
      </section>

      {invoice.notes.trim() ? (
        <section className="invoice-doc__note">
          <h3 className="invoice-doc__note-label">{L.notes}</h3>
          <p>{invoice.notes}</p>
        </section>
      ) : null}

      {invoice.terms.trim() ? (
        <section className="invoice-doc__note">
          <h3 className="invoice-doc__note-label">{L.terms}</h3>
          <p>{invoice.terms}</p>
        </section>
      ) : null}

      <footer className="invoice-doc__footer">{L.generated}</footer>
    </article>
  )
}

function renderParty(party: Invoice['from'], L: InvoiceLabels) {
  const lines: string[] = []
  if (party.name) lines.push(party.name)
  if (party.company && party.company !== party.name) lines.push(party.company)
  if (party.address) lines.push(...party.address.split('\n').map((s) => s.trim()).filter(Boolean))
  return (
    <div className="invoice-doc__party-body">
      {lines.length ? (
        <p className="invoice-doc__party-name">{lines[0]}</p>
      ) : null}
      {lines.slice(1).map((line, i) => (
        <p key={i} className="invoice-doc__party-line">
          {line}
        </p>
      ))}
      {party.email ? <p className="invoice-doc__party-line">{party.email}</p> : null}
      {party.phone ? <p className="invoice-doc__party-line">{party.phone}</p> : null}
      {party.taxId ? (
        <p className="invoice-doc__party-line">
          {L.taxId}: {party.taxId}
        </p>
      ) : null}
    </div>
  )
}

function partyHasData(party: Invoice['from']): boolean {
  return Boolean(party.name || party.company || party.address || party.email || party.phone || party.taxId)
}
