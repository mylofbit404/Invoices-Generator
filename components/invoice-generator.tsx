'use client'

import { useCallback, useEffect, useRef, useState, useTransition, ViewTransition } from 'react'
import type { Locale } from '@/lib/i18n'
import { ui } from '@/lib/i18n'
import type { Invoice, LineItem, Party, PreviewMode, ResultView } from '@/lib/invoice'
import {
  SUPPORTED_CURRENCIES,
  createEmptyInvoice,
  emptyLineItem,
  invoiceFileBase,
  invoiceLabels,
  safeFileName,
} from '@/lib/invoice'
import { clearDraft, loadDraft, saveDraft } from '@/lib/draft'
import { processImageFile } from '@/lib/image'
import { InvoiceDocument } from '@/components/invoice-document'

export function InvoiceGenerator({ locale }: { locale: Locale }) {
  const t = ui[locale]
  const docLang = locale === 'id' ? 'id' : 'en'
  const [invoice, setInvoice] = useState<Invoice>(() => stableInitial(docLang))
  const [, startTransition] = useTransition()
  const [status, setStatus] = useState<string>('')
  const [statusTone, setStatusTone] = useState<'info' | 'success' | 'error'>('info')
  const [mediaError, setMediaError] = useState<string>('')
  const [pdfUrl, setPdfUrl] = useState<string>('')
  const [pdfBusy, setPdfBusy] = useState<boolean>(false)
  const pdfUrlRef = useRef<string>('')

  // After hydration, replace stable placeholder with a fresh invoice or saved draft.
  useEffect(() => {
    const draft = loadDraft()
    setInvoice(draft ?? createEmptyInvoice(docLang))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Autosave (versioned, localStorage, safe). Keep media but it's local only.
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveDraft(invoice)
    }, 400)
    return () => window.clearTimeout(id)
  }, [invoice])

  // Labels for the rendered document (invoice language, not UI language).
  const docLabels = invoiceLabels[invoice.language]

  const update = useCallback((patch: Partial<Invoice>) => {
    setInvoice((prev) => ({ ...prev, ...patch }))
  }, [])

  const updateDiscrete = useCallback((patch: Partial<Invoice>) => {
    startTransition(() => setInvoice((prev) => ({ ...prev, ...patch })))
  }, [])

  const updateParty = useCallback((which: 'from' | 'to', patch: Partial<Party>) => {
    setInvoice((prev) => ({ ...prev, [which]: { ...prev[which], ...patch } }))
  }, [])

  const updateItem = useCallback((id: string, patch: Partial<LineItem>) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }, [])

  const addItem = useCallback(() => {
    startTransition(() => setInvoice((prev) => ({ ...prev, items: [...prev.items, emptyLineItem()] })))
  }, [])

  const removeItem = useCallback((id: string) => {
    startTransition(() =>
      setInvoice((prev) => ({
        ...prev,
        items: prev.items.length <= 1 ? prev.items : prev.items.filter((item) => item.id !== id),
      })),
    )
  }, [])

  // PDF view preview generation.
  const wantsPdfView = invoice.resultView === 'pdf'
  useEffect(() => {
    if (!wantsPdfView) return
    let cancelled = false
    setPdfBusy(true)
    const handle = window.setTimeout(async () => {
      try {
        const { buildInvoicePdf } = await import('@/lib/pdf')
        const result = await buildInvoicePdf(invoice, `${invoiceFileBase(invoice)}.pdf`)
        if (cancelled) {
          URL.revokeObjectURL(result.blobUrl)
          return
        }
        if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current)
        pdfUrlRef.current = result.blobUrl
        setPdfUrl(result.blobUrl)
      } catch {
        if (!cancelled) setPdfUrl('')
      } finally {
        if (!cancelled) setPdfBusy(false)
      }
    }, 250)
    return () => {
      cancelled = true
      window.clearTimeout(handle)
    }
  }, [invoice, wantsPdfView])

  useEffect(() => {
    return () => {
      if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current)
    }
  }, [])

  const flash = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'success') => {
    setStatus(message)
    setStatusTone(tone)
    window.setTimeout(() => setStatus(''), 2600)
  }, [])

  async function handleMediaChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMediaError('')
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const processed = await processImageFile(file)
      update({
        media: {
          dataUrl: processed.dataUrl,
          name: processed.name,
          alt: invoice.media?.alt ?? '',
          mime: processed.mime,
          width: processed.width,
          height: processed.height,
          // store re-encoded png for export; if tainted, empty
          pngBase64: processed.pngBase64,
        },
      })
      flash(t.aDone)
    } catch (err) {
      const code = err instanceof Error && 'code' in err ? (err as { code: string }).code : 'read'
      const message = code === 'type' ? t.fMediaErrorType : code === 'size' ? t.fMediaErrorSize : t.fMediaError
      setMediaError(message)
      setStatus(message)
      setStatusTone('error')
    }
  }

  async function exportPdf() {
    flash(t.aWorking, 'info')
    try {
      const { buildInvoicePdf } = await import('@/lib/pdf')
      const result = await buildInvoicePdf(invoice, `${invoiceFileBase(invoice)}.pdf`)
      triggerDownload(result.blobUrl, result.fileName, true)
      flash(t.aDone)
    } catch {
      flash(t.aError, 'error')
    }
  }

  async function exportDocx() {
    flash(t.aWorking, 'info')
    try {
      const { buildInvoiceDocx } = await import('@/lib/docx')
      const result = await buildInvoiceDocx(invoice, `${invoiceFileBase(invoice)}.docx`)
      triggerDownload(result.blobUrl, result.fileName, true)
      flash(t.aDone)
    } catch {
      flash(t.aError, 'error')
    }
  }

  function doPrint() {
    window.print()
  }

  function resetAll() {
    clearDraft()
    setInvoice(createEmptyInvoice(docLang))
    setMediaError('')
    flash(t.aDone, 'info')
  }

  const mode = invoice.mode
  const resultView = invoice.resultView

  return (
    <div className="inv-app">
      <div className="inv-toolbar no-print" role="group" aria-label={t.mModeTitle}>
        <div className="inv-toolbar__cluster">
          <span className="inv-field__label" id="mode-label">
            {t.mModeTitle}
          </span>
          <div className="inv-segmented" role="radiogroup" aria-labelledby="mode-label">
            <ModeRadio
              name="mode"
              value="preview-only"
              current={mode}
              onChange={(v) => updateDiscrete({ mode: v })}
              label={t.mModePreviewOnly}
              desc={t.mModePreviewOnlyDesc}
            />
            <ModeRadio
              name="mode"
              value="preview-export"
              current={mode}
              onChange={(v) => updateDiscrete({ mode: v })}
              label={t.mModePreviewExport}
              desc={t.mModePreviewExportDesc}
            />
            <ModeRadio
              name="mode"
              value="preview-print"
              current={mode}
              onChange={(v) => updateDiscrete({ mode: v })}
              label={t.mModePreviewPrint}
              desc={t.mModePreviewPrintDesc}
            />
          </div>
        </div>

        <div className="inv-toolbar__cluster">
          <span className="inv-field__label" id="result-label">
            {t.mResultViewTitle}
          </span>
          <div className="inv-segmented" role="radiogroup" aria-labelledby="result-label">
            <button
              type="button"
              role="radio"
              aria-checked={resultView === 'docs'}
              className={`inv-segmented__btn ${resultView === 'docs' ? 'is-active' : ''}`}
              onClick={() => updateDiscrete({ resultView: 'docs' as ResultView })}
            >
              {t.aResultDocs}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={resultView === 'pdf'}
              className={`inv-segmented__btn ${resultView === 'pdf' ? 'is-active' : ''}`}
              onClick={() => updateDiscrete({ resultView: 'pdf' as ResultView })}
            >
              {t.aResultPdf}
            </button>
          </div>
        </div>

        <div className="inv-toolbar__cluster inv-toolbar__actions">
          <button type="button" className="btn btn--ghost" onClick={() => { saveDraft(invoice); flash(t.aDone) }}>
            {t.aSaveDraft}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => { clearDraft(); flash(t.aDone, 'info') }}>
            {t.aClearDraft}
          </button>
          <button type="button" className="btn btn--ghost" onClick={resetAll}>
            {t.aReset}
          </button>
        </div>
      </div>

      <div className="inv-layout">
        <form className="inv-form no-print" onSubmit={(e) => e.preventDefault()} aria-label={t.appTitle}>
          <fieldset className="inv-group">
            <legend className="inv-group__title">{t.fInvoiceNumber}</legend>
            <div className="inv-grid">
              <Field label={t.fInvoiceNumber} htmlFor="invoiceNumber">
                <input
                  id="invoiceNumber"
                  name="invoiceNumber"
                  type="text"
                  value={invoice.invoiceNumber}
                  onChange={(e) => update({ invoiceNumber: e.target.value })}
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
              <Field label={t.fIssueDate} htmlFor="issueDate">
                <input id="issueDate" name="issueDate" type="date" value={invoice.issueDate} onChange={(e) => update({ issueDate: e.target.value })} />
              </Field>
              <Field label={t.fDueDate} htmlFor="dueDate">
                <input id="dueDate" name="dueDate" type="date" value={invoice.dueDate} onChange={(e) => update({ dueDate: e.target.value })} />
              </Field>
              <Field label={t.fCurrency} htmlFor="currency">
                <select id="currency" name="currency" value={invoice.currency} onChange={(e) => update({ currency: e.target.value })}>
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t.fLanguage} htmlFor="docLanguage">
                <select
                  id="docLanguage"
                  name="docLanguage"
                  value={invoice.language}
                  onChange={(e) => update({ language: e.target.value === 'id' ? 'id' : 'en' })}
                >
                  <option value="en">English</option>
                  <option value="id">Bahasa Indonesia</option>
                </select>
              </Field>
            </div>
          </fieldset>

          <fieldset className="inv-group">
            <legend className="inv-group__title">{t.fFromTitle}</legend>
            <PartyFields t={t} prefix="from" value={invoice.from} onChange={(p) => updateParty('from', p)} />
          </fieldset>

          <fieldset className="inv-group">
            <legend className="inv-group__title">{t.fToTitle}</legend>
            <PartyFields t={t} prefix="to" value={invoice.to} onChange={(p) => updateParty('to', p)} />
          </fieldset>

          <fieldset className="inv-group">
            <legend className="inv-group__title">{t.fItemsTitle}</legend>
            <div className="inv-items">
              {invoice.items.map((item, index) => (
                <ViewTransition key={item.id} name={`item-${item.id}`} default="none">
                  <div className="inv-item">
                  <div className="inv-item__head">
                    <span className="inv-item__index">{index + 1}</span>
                    <button
                      type="button"
                      className="btn btn--icon btn--danger"
                      onClick={() => removeItem(item.id)}
                      aria-label={`${t.fRemoveItem} ${index + 1}`}
                      disabled={invoice.items.length <= 1}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                  <div className="inv-grid">
                    <Field label={t.fItemDescription} htmlFor={`desc-${item.id}`} className="inv-grid__wide">
                      <input
                        id={`desc-${item.id}`}
                        name={`desc-${item.id}`}
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder=""
                        autoComplete="off"
                      />
                    </Field>
                    <Field label={t.fItemQty} htmlFor={`qty-${item.id}`}>
                      <input
                        id={`qty-${item.id}`}
                        name={`qty-${item.id}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={0.01}
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, { quantity: toNumber(e.target.value) })}
                      />
                    </Field>
                    <Field label={t.fItemUnitPrice} htmlFor={`price-${item.id}`}>
                      <input
                        id={`price-${item.id}`}
                        name={`price-${item.id}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={0.01}
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, { unitPrice: toNumber(e.target.value) })}
                      />
                    </Field>
                  </div>
                  </div>
                </ViewTransition>
              ))}
            </div>
            <button type="button" className="btn btn--secondary inv-add" onClick={addItem}>
              <PlusIcon /> {t.fAddItem}
            </button>

            <div className="inv-grid inv-grid--2">
              <Field label={t.fTaxRate} htmlFor="taxRate">
                <input
                  id="taxRate"
                  name="taxRate"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={0.01}
                  value={invoice.taxRate}
                  onChange={(e) => update({ taxRate: toNumber(e.target.value) })}
                />
              </Field>
              <Field label={t.fDiscountType} htmlFor="discountType">
                <select
                  id="discountType"
                  name="discountType"
                  value={invoice.discountType}
                  onChange={(e) => update({ discountType: e.target.value === 'percent' ? 'percent' : 'amount' })}
                >
                  <option value="amount">{t.fDiscountAmount}</option>
                  <option value="percent">{t.fDiscountPercent}</option>
                </select>
              </Field>
              <Field label={t.fDiscount} htmlFor="discountValue">
                <input
                  id="discountValue"
                  name="discountValue"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={0.01}
                  value={invoice.discountValue}
                  onChange={(e) => update({ discountValue: toNumber(e.target.value) })}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="inv-group">
            <legend className="inv-group__title">{t.fMediaTitle}</legend>
            <p className="inv-hint" id="media-help">
              {t.fMediaHelp}
            </p>
            <div className="inv-media">
              <label className="btn btn--secondary" htmlFor="media">
                <UploadIcon /> {t.fMediaUpload}
              </label>
              <input
                id="media"
                name="media"
                type="file"
                accept="image/*,.png,.jpg,.jpeg,.gif,.webp,.bmp,.avif,.svg"
                className="sr-only"
                aria-describedby="media-help media-error"
                onChange={handleMediaChange}
              />
              {invoice.media ? (
                <div className="inv-media__preview">
                  <img className="motion-pop" src={invoice.media.dataUrl} alt={invoice.media.alt || t.fMediaTitle} width={invoice.media.width} height={invoice.media.height} />
                  <div className="inv-media__actions">
                    <Field label={t.fMediaAlt} htmlFor="mediaAlt">
                      <input
                        id="mediaAlt"
                        name="mediaAlt"
                        type="text"
                        value={invoice.media.alt}
                        onChange={(e) => update({ media: { ...invoice.media!, alt: e.target.value } })}
                      />
                    </Field>
                    <button type="button" className="btn btn--ghost btn--danger" onClick={() => updateDiscrete({ media: null })}>
                      {t.fMediaRemove}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="inv-hint" id="media-empty">
                  {t.fMediaEmpty}
                </p>
              )}
            </div>
            <p className="inv-error" id="media-error" role="alert" aria-live="polite">
              {mediaError}
            </p>
          </fieldset>

          <fieldset className="inv-group">
            <legend className="inv-group__title">{t.fNotes}</legend>
            <Field label={t.fNotes} htmlFor="notes">
              <textarea id="notes" name="notes" rows={3} value={invoice.notes} onChange={(e) => update({ notes: e.target.value })} placeholder={t.fNotesPlaceholder} />
            </Field>
            <Field label={t.fTerms} htmlFor="terms">
              <textarea id="terms" name="terms" rows={3} value={invoice.terms} onChange={(e) => update({ terms: e.target.value })} placeholder={t.fTermsPlaceholder} />
            </Field>
          </fieldset>
        </form>

        <section className="inv-preview no-print" aria-label={t.aPreviewLabel}>
          <div className="inv-preview__bar">
            <h2 className="inv-preview__title">{t.aPreviewLabel}</h2>
            {mode === 'preview-only' ? <span className="inv-badge">{t.mPreviewOnlyNotice}</span> : null}
          </div>

          {mode !== 'preview-only' && mode === 'preview-export' ? (
            <div className="inv-actions no-print">
              <button type="button" className="btn btn--primary" onClick={exportPdf}>
                <DownloadIcon /> {t.aExportPdf}
              </button>
              <button type="button" className="btn btn--secondary" onClick={exportDocx}>
                <DownloadIcon /> {t.aExportDocx}
              </button>
            </div>
          ) : null}

          {mode !== 'preview-only' && mode === 'preview-print' ? (
            <div className="inv-actions no-print">
              <button type="button" className="btn btn--primary" onClick={doPrint}>
                <PrintIcon /> {t.aPrint}
              </button>
            </div>
          ) : null}

          <div className="inv-preview__stage" aria-live="polite" aria-atomic="false">
            <ViewTransition key={resultView} name="result-view" share="morph" enter="fade-in" exit="fade-out" default="none">
            {resultView === 'pdf' ? (
              <div className="inv-pdf">
                {pdfBusy ? <p className="inv-hint">{t.aWorking}...</p> : null}
                {pdfUrl ? (
                  <iframe className="inv-pdf__frame" src={pdfUrl} title={t.aPreviewLabel} />
                ) : (
                  <p className="inv-hint">{t.aWorking}...</p>
                )}
              </div>
            ) : (
              <InvoiceDocument invoice={invoice} labels={docLabels} />
            )}
            </ViewTransition>
          </div>
        </section>
      </div>

      {/* Print section */}
      <section className="inv-print-section print-only" id="print-section" aria-label={t.aPrintOnly}>
        <InvoiceDocument invoice={invoice} labels={docLabels} id="print-invoice" />
      </section>

      {mode === 'preview-print' ? (
        <section className="inv-printable no-print" aria-label={t.sSectionPrintTitle}>
          <div className="inv-printable__head">
            <div>
              <h2 className="inv-printable__title">{t.sSectionPrintTitle}</h2>
              <p className="inv-hint">{t.sSectionPrintBody}</p>
            </div>
            <button type="button" className="btn btn--primary" onClick={doPrint}>
              <PrintIcon /> {t.aPrintSection}
            </button>
          </div>
          <div className="inv-printable__paper">
            <InvoiceDocument invoice={invoice} labels={docLabels} />
          </div>
        </section>
      ) : null}

      <p
        className={`inv-status ${statusTone === 'error' ? 'inv-status--error' : statusTone === 'success' ? 'inv-status--success' : ''}`}
        role="status"
        aria-live="polite"
      >
        {statusTone === 'error' ? `${t.aError}: ` : ''}
        {status}
      </p>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={['inv-field', className].filter(Boolean).join(' ')}>
      <label className="inv-field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  )
}

function PartyFields({
  t,
  prefix,
  value,
  onChange,
}: {
  t: (typeof ui)['en']
  prefix: string
  value: Party
  onChange: (patch: Partial<Party>) => void
}) {
  return (
    <div className="inv-grid inv-grid--2">
      <Field label={t.fName} htmlFor={`${prefix}-name`}>
        <input id={`${prefix}-name`} name={`${prefix}-name`} type="text" value={value.name} onChange={(e) => onChange({ name: e.target.value })} autoComplete="name" />
      </Field>
      <Field label={t.fCompany} htmlFor={`${prefix}-company`}>
        <input id={`${prefix}-company`} name={`${prefix}-company`} type="text" value={value.company} onChange={(e) => onChange({ company: e.target.value })} autoComplete="organization" />
      </Field>
      <Field label={t.fEmail} htmlFor={`${prefix}-email`}>
        <input id={`${prefix}-email`} name={`${prefix}-email`} type="email" value={value.email} onChange={(e) => onChange({ email: e.target.value })} autoComplete="email" spellCheck={false} />
      </Field>
      <Field label={t.fPhone} htmlFor={`${prefix}-phone`}>
        <input id={`${prefix}-phone`} name={`${prefix}-phone`} type="tel" value={value.phone} onChange={(e) => onChange({ phone: e.target.value })} autoComplete="tel" />
      </Field>
      <Field label={t.fAddress} htmlFor={`${prefix}-address`} className="inv-grid__wide">
        <textarea id={`${prefix}-address`} name={`${prefix}-address`} rows={2} value={value.address} onChange={(e) => onChange({ address: e.target.value })} autoComplete="street-address" />
      </Field>
      <Field label={t.fTaxId} htmlFor={`${prefix}-taxId`}>
        <input id={`${prefix}-taxId`} name={`${prefix}-taxId`} type="text" value={value.taxId} onChange={(e) => onChange({ taxId: e.target.value })} autoComplete="off" spellCheck={false} />
      </Field>
    </div>
  )
}

function ModeRadio({
  name,
  value,
  current,
  onChange,
  label,
  desc,
}: {
  name: string
  value: PreviewMode
  current: PreviewMode
  onChange: (v: PreviewMode) => void
  label: string
  desc: string
}) {
  return (
    <label className={`inv-radio ${current === value ? 'is-active' : ''}`} title={desc}>
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onChange(value)} />
      <span>{label}</span>
    </label>
  )
}

function stableInitial(lang: 'en' | 'id'): Invoice {
  return {
    ...createEmptyInvoice(lang),
    invoiceNumber: '',
    issueDate: '',
    dueDate: '',
    items: [{ id: 'item-1', description: '', quantity: 1, unitPrice: 0 }],
  }
}

function toNumber(value: string): number {
  const n = Number.parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

function triggerDownload(url: string, fileName: string, revoke: boolean) {
  const a = document.createElement('a')
  a.href = url
  a.download = safeFileName(fileName)
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  if (revoke) {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}
function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 2v8m0 0L5 7m3 3 3-3M3 13h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}
function PrintIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4 6V2h8v4M4 12H3V8h10v4h-1M4 10h8v4H4z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" fill="none" />
    </svg>
  )
}
function UploadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 10V3m0 0L5 6m3-3 3 3M3 12h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

