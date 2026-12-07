# Printing + Exports

## Print section

`mode=preview-print` renders `#print-section` (a clean `<InvoiceDocument>`,
`print-only`, hidden on screen, shown in print) plus a printable paper copy and
a Print button. `@media print` hides `.no-print`, header/footer, form, toolbar,
preview, actions; forces light palette; `@page margin`; page-break inside
tables/totals avoided; `window.print()`. No chrome in print. Same data.

`mode=preview-only` and `preview-export` do not show print controls (per spec).
Printing via browser still prints only the invoice in print mode.

## Export PDF

`lib/pdf.ts`, `pdf-lib`, lazy `import()`. A4; title; number; dates; currency;
from/bill-to; optional re-encoded PNG logo; item table (description, qty, unit
price, amount); subtotal/discount/tax/total; notes; terms; generated note;
selectable text; basic pagination; localized labels; safe filename; `Blob` +
object URL + `download` + revoke. No server. No HTML rasterization.

## Export DOCX ("docs")

`lib/docx.ts`, `docx`, lazy `import()`. `Document`; headings; `Paragraph`;
`TextRun`; `Table` (header + rows); totals; notes; terms; optional `ImageRun`
PNG; localized; `Packer.toBlob`; `Blob` + object URL + `download` + revoke;
safe filename `.docx`. Word-compatible. No macros. No remote content. No
server.

## Result views

Docs view = rendered `<InvoiceDocument>`. PDF view = generated PDF embedded in
`<iframe>` blob (debounced regen). Both from same `Invoice`. Preview-only vs
preview+export vs preview+print per spec. "preview only (the docs or pdf
result)" = result view toggle works in every mode.

## Print-to-PDF

Use browser print dialog on print section -> save as PDF. No extra dep.
