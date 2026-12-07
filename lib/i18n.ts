export const locales = ['en', 'id'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

interface UIStrings {
  // meta
  siteName: string
  tagline: string
  metaDescription: string
  // nav
  navHome: string
  navCreate: string
  navFeatures: string
  navFaq: string
  navLanguage: string
  navThemeLight: string
  navThemeDark: string
  navThemeSystem: string
  navThemeLabel: string
  skipToContent: string
  // hero
  heroEyebrow: string
  heroTitle: string
  heroSubtitle: string
  heroCtaPrimary: string
  heroCtaSecondary: string
  heroNote: string
  // sections
  featuresTitle: string
  featuresSubtitle: string
  howTitle: string
  howSubtitle: string
  privacyTitle: string
  privacyBody: string
  languagesTitle: string
  languagesBody: string
  themesTitle: string
  themesBody: string
  accessibilityTitle: string
  accessibilityBody: string
  outputsTitle: string
  outputsBody: string
  faqTitle: string
  footerTagline: string
  footerBuilt: string
  // app
  appTitle: string
  appSubtitle: string
  appBackHome: string
  // invoice fields
  fInvoiceNumber: string
  fIssueDate: string
  fDueDate: string
  fCurrency: string
  fLanguage: string
  fFromTitle: string
  fToTitle: string
  fName: string
  fCompany: string
  fEmail: string
  fPhone: string
  fAddress: string
  fTaxId: string
  fItemsTitle: string
  fItemDescription: string
  fItemQty: string
  fItemUnitPrice: string
  fAddItem: string
  fRemoveItem: string
  fTaxRate: string
  fDiscount: string
  fDiscountType: string
  fDiscountAmount: string
  fDiscountPercent: string
  fNotes: string
  fTerms: string
  fNotesPlaceholder: string
  fTermsPlaceholder: string
  // media
  fMediaTitle: string
  fMediaHelp: string
  fMediaUpload: string
  fMediaRemove: string
  fMediaAlt: string
  fMediaEmpty: string
  fMediaError: string
  fMediaErrorType: string
  fMediaErrorSize: string
  // totals
  // doc labels on invoice
  // actions / modes
  aResultDocs: string
  aResultPdf: string
  aExportPdf: string
  aExportDocx: string
  aPrint: string
  aPrintSection: string
  aReset: string
  aSaveDraft: string
  aClearDraft: string
  aWorking: string
  aDone: string
  aError: string
  aPreviewLabel: string
  aPrintOnly: string
  // mode labels
  mModeTitle: string
  mResultViewTitle: string
  mModePreviewOnly: string
  mModePreviewOnlyDesc: string
  mModePreviewExport: string
  mModePreviewExportDesc: string
  mModePreviewPrint: string
  mModePreviewPrintDesc: string
  mPreviewOnlyNotice: string
  // status section
  sSectionPrintTitle: string
  sSectionPrintBody: string
  // faq items
  faq: { q: string; a: string }[]
}

export const ui: Record<Locale, UIStrings> = {
  en: {
    siteName: 'Invoices Generator',
    tagline: 'Create clean invoices in seconds. No signup, no backend, no tracking.',
    metaDescription:
      'Free invoice generator. Create professional invoices, preview them, then export as PDF or Word (DOCX), or print. Bilingual English and Indonesian, light and dark themes, fully private client-side processing, works offline, deploys to Vercel free tier or any static host.',
    navHome: 'Home',
    navCreate: 'Create invoice',
    navFeatures: 'Features',
    navFaq: 'FAQ',
    navLanguage: 'Language',
    navThemeLight: 'Light',
    navThemeDark: 'Dark',
    navThemeSystem: 'System',
    navThemeLabel: 'Theme',
    skipToContent: 'Skip to content',
    heroEyebrow: 'Free, private, no account',
    heroTitle: 'Invoices, made simple.',
    heroSubtitle:
      'Fill in the details, watch the invoice update live, then export a clean PDF or Word document or print it. Everything runs in your browser. Nothing is uploaded.',
    heroCtaPrimary: 'Create invoice',
    heroCtaSecondary: 'See how it works',
    heroNote: 'No signup. No data leaves your device. English and Indonesian. Light and dark.',
    featuresTitle: 'Everything you need, nothing you do not',
    featuresSubtitle:
      'A focused tool that does one job well: turn details into a professional invoice you can share.',
    howTitle: 'Three steps',
    howSubtitle: 'From blank form to a finished document.',
    privacyTitle: 'Private by design',
    privacyBody:
      'There is no server and no database. Your invoice data stays in your browser, is never uploaded, and exports are generated on your device. Close the tab and nothing is left behind, except an optional local draft you can clear.',
    languagesTitle: 'English and Indonesian',
    languagesBody:
      'Switch the interface between English and Indonesian, and choose the language of the invoice itself independently. Number, currency, and date formatting follow your locale.',
    themesTitle: 'Light and dark',
    themesBody:
      'A calm light theme and a refined dark theme. Follows your system setting, remembers your choice, and stays readable. Printing always uses a clean light layout.',
    accessibilityTitle: 'Accessible by default',
    accessibilityBody:
      'Keyboard navigable, visible focus, labelled controls, WCAG AA contrast, screen-reader friendly, respects reduced motion, and works on small screens. No information is conveyed by color alone.',
    outputsTitle: 'Preview, export, or print',
    outputsBody:
      'See a live document preview in Docs or PDF view. Pick your mode: preview only, preview with export to PDF or DOCX download, or preview with a printable section.',
    faqTitle: 'Frequently asked questions',
    footerTagline: 'A small, fast, private invoice tool.',
    footerBuilt: 'Built as a static site. Deploys to Vercel free tier or any static host. No tracking.',
    appTitle: 'Create invoice',
    appSubtitle: 'Fill in your details. The preview updates as you type.',
    appBackHome: 'Back to home',
    fInvoiceNumber: 'Invoice number',
    fIssueDate: 'Issue date',
    fDueDate: 'Due date',
    fCurrency: 'Currency',
    fLanguage: 'Invoice language',
    fFromTitle: 'From (your business)',
    fToTitle: 'Bill to (customer)',
    fName: 'Name',
    fCompany: 'Company',
    fEmail: 'Email',
    fPhone: 'Phone',
    fAddress: 'Address',
    fTaxId: 'Tax ID',
    fItemsTitle: 'Line items',
    fItemDescription: 'Description',
    fItemQty: 'Qty',
    fItemUnitPrice: 'Unit price',
    fAddItem: 'Add item',
    fRemoveItem: 'Remove item',
    fTaxRate: 'Tax rate (%)',
    fDiscount: 'Discount',
    fDiscountType: 'Discount type',
    fDiscountAmount: 'Amount',
    fDiscountPercent: 'Percent',
    fNotes: 'Notes',
    fTerms: 'Terms',
    fNotesPlaceholder: 'Anything the customer should know',
    fTermsPlaceholder: 'Payment terms, e.g. Net 14 days',
    fMediaTitle: 'Media (optional)',
    fMediaHelp:
      'Upload a logo or image to place on the invoice. PNG, JPG, WEBP, GIF, or other image formats. Leave empty to skip; nothing breaks.',
    fMediaUpload: 'Upload image',
    fMediaRemove: 'Remove image',
    fMediaAlt: 'Image description (alt text)',
    fMediaEmpty: 'No image added. The invoice renders fine without one.',
    fMediaError: 'Could not read that image. Try another file.',
    fMediaErrorType: 'That file is not an image. Choose a PNG, JPG, WEBP, GIF, or other image.',
    fMediaErrorSize: 'Image is too large. Maximum size is 8 MB.',
    aResultDocs: 'Docs view',
    aResultPdf: 'PDF view',
    aExportPdf: 'Download PDF',
    aExportDocx: 'Download DOCX',
    aPrint: 'Print',
    aPrintSection: 'Print section',
    aReset: 'Reset',
    aSaveDraft: 'Save draft',
    aClearDraft: 'Clear draft',
    aWorking: 'Working',
    aDone: 'Done',
    aError: 'Error',
    aPreviewLabel: 'Invoice preview',
    aPrintOnly: 'Printable invoice',
    mModeTitle: 'Preview and output mode',
    mResultViewTitle: 'Result view',
    mModePreviewOnly: 'Preview only',
    mModePreviewOnlyDesc: 'Show the invoice. No export or print controls.',
    mModePreviewExport: 'Preview + export',
    mModePreviewExportDesc: 'Show the invoice plus download PDF and DOCX.',
    mModePreviewPrint: 'Preview + print',
    mModePreviewPrintDesc: 'Show the invoice plus a printable section and print button.',
    mPreviewOnlyNotice: 'Preview only mode. Export and print controls are hidden.',
    sSectionPrintTitle: 'Print section',
    sSectionPrintBody: 'A clean, print-ready copy of your invoice. Use Print to open your browser print dialog.',
    faq: [
      {
        q: 'Is this invoice generator really free?',
        a: 'Yes. There is no account, no paywall, and no server to pay for. Everything runs in your browser.',
      },
      {
        q: 'Is my data private?',
        a: 'Your invoice data never leaves your device. There is no backend, no upload, and no tracking. Images you add are processed locally in your browser.',
      },
      {
        q: 'Can I export the invoice as PDF or Word?',
        a: 'Yes. Download a PDF or a Word (DOCX) document generated on your device, or print to PDF from your browser. You can also print directly.',
      },
      {
        q: 'What image formats can I upload for the logo or media?',
        a: 'PNG, JPG, WEBP, GIF, and other image formats. The image is optional; the invoice renders cleanly without it.',
      },
      {
        q: 'Does it work on mobile and offline?',
        a: 'Yes. The layout adapts to phones and desktops, and once loaded it works without a network connection.',
      },
      {
        q: 'Which languages are supported?',
        a: 'The interface and the invoice are available in English and Indonesian, switchable independently.',
      },
      {
        q: 'What are preview-only, preview + export, and preview + print?',
        a: 'Preview-only shows the invoice. Preview + export adds PDF and DOCX download. Preview + print adds a printable section and print button.',
      },
      {
        q: 'Can I host it myself or on Vercel free tier?',
        a: 'Yes. It builds to a static site with no server runtime, so it deploys to Vercel free tier, any static host, any low-spec VPS, or any machine.',
      },
    ],
  },
  id: {
    siteName: 'Invoices Generator',
    tagline: 'Buat faktur bersih dalam hitungan detik. Tanpa daftar, tanpa server, tanpa pelacakan.',
    metaDescription:
      'Generator faktur gratis. Buat faktur profesional, pratinjau, lalu ekspor sebagai PDF atau Word (DOCX), atau cetak. Dwibahasa Inggris dan Indonesia, tema terang dan gelap, diproses sepenuhnya di sisi klien, bisa offline, bisa di-deploy ke Vercel gratis atau host statis mana pun.',
    navHome: 'Beranda',
    navCreate: 'Buat faktur',
    navFeatures: 'Fitur',
    navFaq: 'FAQ',
    navLanguage: 'Bahasa',
    navThemeLight: 'Terang',
    navThemeDark: 'Gelap',
    navThemeSystem: 'Sistem',
    navThemeLabel: 'Tema',
    skipToContent: 'Lewati ke konten',
    heroEyebrow: 'Gratis, privat, tanpa akun',
    heroTitle: 'Faktur, jadi mudah.',
    heroSubtitle:
      'Isi detailnya, lihat faktur diperbarui langsung, lalu ekspor PDF atau dokumen Word yang bersih atau cetak. Semua berjalan di browser Anda. Tidak ada yang diunggah.',
    heroCtaPrimary: 'Buat faktur',
    heroCtaSecondary: 'Lihat cara kerjanya',
    heroNote: 'Tanpa daftar. Tidak ada data yang keluar dari perangkat Anda. Bahasa Inggris dan Indonesia. Terang dan gelap.',
    featuresTitle: 'Semua yang Anda butuhkan, tidak lebih',
    featuresSubtitle: 'Alat yang fokus melakukan satu hal dengan baik: mengubah detail menjadi faktur profesional yang bisa dibagikan.',
    howTitle: 'Tiga langkah',
    howSubtitle: 'Dari formulir kosong menjadi dokumen selesai.',
    privacyTitle: 'Privat sejak awal',
    privacyBody:
      'Tidak ada server dan tidak ada basis data. Data faktur Anda tetap di browser Anda, tidak pernah diunggah, dan hasil ekspor dibuat di perangkat Anda. Tutup tab dan tidak ada yang tersisa, kecuali draf lokal opsional yang bisa dihapus.',
    languagesTitle: 'Bahasa Inggris dan Indonesia',
    languagesBody:
      'Ganti antarmuka antara bahasa Inggris dan Indonesia, dan pilih bahasa faktur itu sendiri secara terpisah. Pemformatan angka, mata uang, dan tanggal mengikuti lokal Anda.',
    themesTitle: 'Terang dan gelap',
    themesBody:
      'Tema terang yang tenang dan tema gelap yang halus. Mengikuti pengaturan sistem Anda, mengingat pilihan Anda, dan tetap mudah dibaca. Pencetakan selalu memakai tata letak terang yang bersih.',
    accessibilityTitle: 'Aksesibel sejak awal',
    accessibilityBody:
      'Bisa dinavigasi papan ketik, fokus terlihat, kontrol berlabel, kontras WCAG AA, ramah pembaca layar, menghormati pengurangan gerakan, dan berfungsi di layar kecil. Tidak ada informasi yang disampaikan hanya dengan warna.',
    outputsTitle: 'Pratinjau, ekspor, atau cetak',
    outputsBody:
      'Lihat pratinjau dokumen langsung dalam tampilan Docs atau PDF. Pilih mode: hanya pratinjau, pratinjau dengan ekspor PDF atau unduh DOCX, atau pratinjau dengan bagian yang bisa dicetak.',
    faqTitle: 'Pertanyaan yang sering diajukan',
    footerTagline: 'Alat faktur kecil, cepat, dan privat.',
    footerBuilt: 'Dibangun sebagai situs statis. Bisa di-deploy ke Vercel gratis atau host statis mana pun. Tanpa pelacakan.',
    appTitle: 'Buat faktur',
    appSubtitle: 'Isi detail Anda. Pratinjau diperbarui saat Anda mengetik.',
    appBackHome: 'Kembali ke beranda',
    fInvoiceNumber: 'Nomor faktur',
    fIssueDate: 'Tanggal terbit',
    fDueDate: 'Tanggal jatuh tempo',
    fCurrency: 'Mata uang',
    fLanguage: 'Bahasa faktur',
    fFromTitle: 'Dari (bisnis Anda)',
    fToTitle: 'Tagih ke (pelanggan)',
    fName: 'Nama',
    fCompany: 'Perusahaan',
    fEmail: 'Email',
    fPhone: 'Telepon',
    fAddress: 'Alamat',
    fTaxId: 'NPWP / ID pajak',
    fItemsTitle: 'Rincian item',
    fItemDescription: 'Deskripsi',
    fItemQty: 'Jml',
    fItemUnitPrice: 'Harga satuan',
    fAddItem: 'Tambah item',
    fRemoveItem: 'Hapus item',
    fTaxRate: 'Tarif pajak (%)',
    fDiscount: 'Diskon',
    fDiscountType: 'Jenis diskon',
    fDiscountAmount: 'Jumlah',
    fDiscountPercent: 'Persen',
    fNotes: 'Catatan',
    fTerms: 'Ketentuan',
    fNotesPlaceholder: 'Hal yang perlu diketahui pelanggan',
    fTermsPlaceholder: 'Ketentuan pembayaran, mis. Net 14 hari',
    fMediaTitle: 'Media (opsional)',
    fMediaHelp:
      'Unggah logo atau gambar untuk ditaruh di faktur. PNG, JPG, WEBP, GIF, atau format gambar lain. Biarkan kosong untuk melewati; tidak ada yang rusak.',
    fMediaUpload: 'Unggah gambar',
    fMediaRemove: 'Hapus gambar',
    fMediaAlt: 'Deskripsi gambar (teks alt)',
    fMediaEmpty: 'Belum ada gambar. Faktur tetap rapi tanpanya.',
    fMediaError: 'Tidak bisa membaca gambar itu. Coba file lain.',
    fMediaErrorType: 'File itu bukan gambar. Pilih PNG, JPG, WEBP, GIF, atau gambar lain.',
    fMediaErrorSize: 'Gambar terlalu besar. Maksimal 8 MB.',
    aResultDocs: 'Tampilan Docs',
    aResultPdf: 'Tampilan PDF',
    aExportPdf: 'Unduh PDF',
    aExportDocx: 'Unduh DOCX',
    aPrint: 'Cetak',
    aPrintSection: 'Bagian cetak',
    aReset: 'Atur ulang',
    aSaveDraft: 'Simpan draf',
    aClearDraft: 'Hapus draf',
    aWorking: 'Memproses',
    aDone: 'Selesai',
    aError: 'Galat',
    aPreviewLabel: 'Pratinjau faktur',
    aPrintOnly: 'Faktur siap cetak',
    mModeTitle: 'Mode pratinjau dan output',
    mResultViewTitle: 'Tampilan hasil',
    mModePreviewOnly: 'Hanya pratinjau',
    mModePreviewOnlyDesc: 'Tampilkan faktur. Tanpa kontrol ekspor atau cetak.',
    mModePreviewExport: 'Pratinjau + ekspor',
    mModePreviewExportDesc: 'Tampilkan faktur plus unduh PDF dan DOCX.',
    mModePreviewPrint: 'Pratinjau + cetak',
    mModePreviewPrintDesc: 'Tampilkan faktur plus bagian siap cetak dan tombol cetak.',
    mPreviewOnlyNotice: 'Mode hanya pratinjau. Kontrol ekspor dan cetak disembunyikan.',
    sSectionPrintTitle: 'Bagian cetak',
    sSectionPrintBody: 'Salinan faktur yang bersih dan siap cetak. Gunakan Cetak untuk membuka dialog cetak browser.',
    faq: [
      {
        q: 'Apakah generator faktur ini benar-benar gratis?',
        a: 'Ya. Tidak ada akun, tidak ada biaya, dan tidak ada server yang harus dibayar. Semua berjalan di browser Anda.',
      },
      {
        q: 'Apakah data saya privat?',
        a: 'Data faktur Anda tidak pernah keluar dari perangkat Anda. Tidak ada backend, tidak ada unggahan, dan tidak ada pelacakan. Gambar yang Anda tambahkan diproses secara lokal di browser.',
      },
      {
        q: 'Bisakah saya mengekspor faktur sebagai PDF atau Word?',
        a: 'Ya. Unduh dokumen PDF atau Word (DOCX) yang dibuat di perangkat Anda, atau cetak ke PDF dari browser. Anda juga bisa mencetak langsung.',
      },
      {
        q: 'Format gambar apa yang bisa diunggah untuk logo atau media?',
        a: 'PNG, JPG, WEBP, GIF, dan format gambar lain. Gambarnya opsional; faktur tetap rapi tanpanya.',
      },
      {
        q: 'Apakah bisa di mobile dan offline?',
        a: 'Ya. Tata letak menyesuaikan ponsel dan desktop, dan setelah dimuat bisa dipakai tanpa koneksi.',
      },
      {
        q: 'Bahasa apa saja yang didukung?',
        a: 'Antarmuka dan faktur tersedia dalam bahasa Inggris dan Indonesia, bisa diganti secara terpisah.',
      },
      {
        q: 'Apa itu hanya-pratinjau, pratinjau + ekspor, dan pratinjau + cetak?',
        a: 'Hanya-pratinjau menampilkan faktur. Pratinjau + ekspor menambah unduhan PDF dan DOCX. Pratinjau + cetak menambah bagian siap cetak dan tombol cetak.',
      },
      {
        q: 'Bisakah saya menghosting sendiri atau di Vercel gratis?',
        a: 'Ya. Menghasilkan situs statis tanpa runtime server, sehingga bisa di-deploy ke Vercel gratis, host statis mana pun, VPS spesifikasi rendah, atau mesin apa pun.',
      },
    ],
  },
}