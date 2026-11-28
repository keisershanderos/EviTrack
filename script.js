/* ============================================================
   EviTrack — script.js
   Vanilla JavaScript: no external libraries.

   Sections:
   1.  Evidence Type Definitions
   2.  Utility Functions (escHtml, formatDate, formatRupiah, replaceVars)
   3.  Berita Acara Templates (5 types, full legal Indonesian language)
   4.  Wizard Step Definitions (fields per step per evidence type)
   5.  App State & FAQ Data
   6.  Navbar & Mobile Menu
   7.  FAQ Accordion
   8.  Evidence Type Cards Renderer
   9.  Wizard: Open / Close / Navigate
   10. Form Field Renderer
   11. Input Validation
   12. Live Preview (Berita Acara) Renderer
   13. LocalStorage: Save & Restore Progress
   14. Evidence List (Daftar Bukti) — Save, Render, Delete
   15. Print & Copy Features
   16. Toast Notification
   17. Init
============================================================ */

/* ════════════════════════════════════════════════════════════
   1. EVIDENCE TYPE DEFINITIONS
════════════════════════════════════════════════════════════ */
const BUKTI_TYPES = [
  {
    id: 'bukti_surat',
    label: 'Bukti Surat',
    desc: 'Dokumen tertulis berupa surat, akta, kontrak, nota, atau arsip resmi yang relevan sebagai alat bukti.',
    iconSvg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-100',
    dasar_hukum: 'Pasal 184 ayat (1) huruf c KUHAP; Pasal 1866 KUHPerdata (alat bukti tertulis)',
  },
  {
    id: 'bukti_elektronik',
    label: 'Bukti Elektronik',
    desc: 'Informasi elektronik berupa email, pesan singkat, tangkapan layar, log sistem, atau rekaman digital.',
    iconSvg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    color: 'text-violet-700', bg: 'bg-violet-50', border: 'border-violet-100',
    dasar_hukum: 'Pasal 184 ayat (1) KUHAP jo. Pasal 5 UU No. 11 Tahun 2008 tentang ITE (alat bukti elektronik)',
  },
  {
    id: 'foto_video',
    label: 'Foto / Video / Rekaman',
    desc: 'Barang bukti berupa foto, video, rekaman audio, atau hasil pengamatan yang direkam secara visual atau audio.',
    iconSvg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-100',
    dasar_hukum: 'Pasal 184 ayat (1) KUHAP jo. Pasal 5 UU ITE No. 11 Tahun 2008; rekaman sebagai petunjuk',
  },
  {
    id: 'barang_fisik',
    label: 'Barang Fisik / Benda',
    desc: 'Benda nyata yang digunakan, ditemukan, atau terkait langsung dengan peristiwa yang disengketakan.',
    iconSvg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-100',
    dasar_hukum: 'Pasal 184 ayat (1) huruf b KUHAP (barang bukti); Pasal 39 KUHAP (benda sitaan)',
  },
  {
    id: 'keterangan_saksi',
    label: 'Keterangan Saksi',
    desc: 'Pernyataan atau keterangan tertulis dari saksi yang mengetahui, melihat, atau mendengar peristiwa terkait.',
    iconSvg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-100',
    dasar_hukum: 'Pasal 184 ayat (1) huruf a KUHAP (keterangan saksi); Pasal 1 angka 26–27 KUHAP',
  },
];

/* ════════════════════════════════════════════════════════════
   2. UTILITY FUNCTIONS
════════════════════════════════════════════════════════════ */

/** Escape HTML special chars to prevent XSS in preview */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Format date string (YYYY-MM-DD) → Indonesian long format */
function formatDateID(dateStr) {
  if (!dateStr) return '[tanggal]';
  const months = ['Januari','Februari','Maret','April','Mei','Juni',
                  'Juli','Agustus','September','Oktober','November','Desember'];
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  return `${parseInt(d)} ${months[parseInt(m)-1]} ${y}`;
}

/** Format IDR amount string with thousand separators */
function formatRupiah(val) {
  if (!val) return '[nominal]';
  const num = String(val).replace(/\D/g, '');
  if (!num) return val;
  return 'Rp\u00a0' + parseInt(num).toLocaleString('id-ID');
}

/**
 * Replaces all {{key}} markers in an HTML template string with
 * values from the data object. Unfilled markers get a yellow placeholder span.
 */
function replaceVars(template, data) {
  return template.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
    const val = data[key.trim()];
    if (val && String(val).trim() !== '') return `<strong>${escHtml(val)}</strong>`;
    return `<span class="placeholder">[${key.trim()}]</span>`;
  });
}

/** Generate a sequential evidence number e.g. B.A.PB-003 */
function generateNomorBukti(jenisId) {
  const list = loadBuktiList();
  const prefix = { bukti_surat:'BS', bukti_elektronik:'BE', foto_video:'FV', barang_fisik:'BF', keterangan_saksi:'KS' }[jenisId] || 'BB';
  const count = list.filter(b => b.jenis_id === jenisId).length + 1;
  return `B.A.${prefix}-${String(count).padStart('3','0')}`;
}

/* ════════════════════════════════════════════════════════════
   3. BERITA ACARA TEMPLATES
   Each returns an HTML string for the preview panel.
   Full legal Indonesian language with standard clauses:
   - Identitas bukti + dasar hukum
   - Keaslian dan perolehan
   - Chain of Custody (rantai penguasaan)
   - Kerahasiaan
   - Pengembalian / penyerahan bukti
════════════════════════════════════════════════════════════ */

/** Shared KOP (letterhead) for all Berita Acara */
function renderKop(d) {
  const namaKantor = d.nama_kantor_advokat || '[Nama Kantor Advokat]';
  const alamatKantor = d.alamat_kantor || '[Alamat Kantor]';
  return `
<div class="kop-instansi">
  <div class="nama-instansi">${escHtml(namaKantor)}</div>
  <div class="sub-instansi">${escHtml(alamatKantor)}</div>
</div>`;
}

/** Shared Chain of Custody table clause */
function renderChainOfCustody(d) {
  const tglTerima = d.tanggal_penerimaan ? formatDateID(d.tanggal_penerimaan) : '[tanggal]';
  const namaAdvokat = d.nama_advokat || '[nama advokat]';
  return `
<p class="pasal">Pasal 4 — Rantai Penguasaan Bukti (Chain of Custody)</p>
<p class="indent">(1) Sejak diterimanya barang bukti ini, Advokat bertanggung jawab penuh atas integritas dan keutuhan barang bukti.</p>
<p class="indent">(2) Rantai penguasaan bukti dicatat sebagai berikut:</p>
<table class="coc-table">
  <thead>
    <tr>
      <th>No.</th>
      <th>Tanggal</th>
      <th>Penerima</th>
      <th>Tindakan</th>
      <th>Paraf</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>${escHtml(tglTerima)}</td>
      <td>${escHtml(namaAdvokat)}</td>
      <td>Penerimaan awal dari ${escHtml(d.nama_penyerah || '[penyerah]')}</td>
      <td>________</td>
    </tr>
    <tr>
      <td>2</td>
      <td>&nbsp;</td>
      <td>&nbsp;</td>
      <td>&nbsp;</td>
      <td>&nbsp;</td>
    </tr>
  </tbody>
</table>
<p class="indent">(3) Setiap pemindahtanganan, pemeriksaan, atau akses terhadap barang bukti wajib dicatat dalam tabel di atas.</p>`;
}

/** Shared closing clauses (kerahasiaan, pengembalian, penutup) */
function renderPenutup(d) {
  const tgl = d.tanggal_penerimaan ? formatDateID(d.tanggal_penerimaan) : '[tanggal]';
  const namaAdvokat = d.nama_advokat || '[nama advokat]';
  const namaKota = d.kota_pembuatan || '[kota]';
  return `
<p class="pasal">Pasal 5 — Kerahasiaan</p>
<p class="indent">Seluruh isi, substansi, dan keberadaan barang bukti ini bersifat rahasia dan hanya dapat diakses oleh pihak yang berwenang. Advokat terikat oleh kewajiban kerahasiaan profesi sebagaimana diatur dalam Pasal 19 UU No. 18 Tahun 2003 tentang Advokat.</p>

<p class="pasal">Pasal 6 — Pengembalian atau Penyerahan Bukti</p>
<p class="indent">(1) Barang bukti akan dikembalikan kepada penyerah atau diserahkan kepada instansi yang berwenang setelah keperluan pembuktian selesai atau atas perintah pengadilan.<br/>
(2) Penyerahan kembali barang bukti akan disertai dengan berita acara tersendiri yang ditandatangani para pihak.</p>

<p class="pasal">Pasal 7 — Penutup</p>
<p class="indent">Berita acara ini dibuat dalam rangkap 2 (dua), masing-masing untuk Advokat dan Penyerah Bukti, dan berlaku sejak ditandatangani oleh para pihak.</p>

<p>Demikian Berita Acara ini dibuat di <strong>${escHtml(namaKota)}</strong> pada tanggal <strong>${escHtml(tgl)}</strong>.</p>

<div class="signature-block">
  <div class="signature-box">
    <p>Penyerah Bukti</p>
    <div class="signature-line"></div>
    <p>{{nama_penyerah}}</p>
  </div>
  <div class="signature-box">
    <p>Advokat Penerima</p>
    <div class="signature-line"></div>
    <p>${escHtml(namaAdvokat)}</p>
    <p style="font-size:11px;">No. KTA: {{nomor_kta_advokat}}</p>
  </div>
</div>`;
}

// ── Template: Bukti Surat ────────────────────────────────
const TEMPLATE_BUKTI_SURAT = (d) => {
  const tgl = formatDateID(d.tanggal_penerimaan);
  const nomor = d.nomor_bukti || '[nomor]';
  return `
${renderKop(d)}
<h1>Berita Acara Penerimaan dan Penyimpanan</h1>
<h2>Barang Bukti Surat</h2>
<p class="ba-nomor">Nomor: ${escHtml(nomor)}</p>
<hr class="doc-divider"/>
<p>Pada hari ini, <strong>${tgl}</strong>, bertempat di <strong>{{kota_pembuatan}}</strong>, yang bertanda tangan di bawah ini:</p>
<div class="identitas-row"><span class="label">Nama Advokat</span><span>:</span><span>{{nama_advokat}}</span></div>
<div class="identitas-row"><span class="label">No. KTA</span><span>:</span><span>{{nomor_kta_advokat}}</span></div>
<div class="identitas-row"><span class="label">Kantor Advokat</span><span>:</span><span>{{nama_kantor_advokat}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENERIMA</strong>, telah menerima barang bukti dari:</p>
<div class="identitas-row"><span class="label">Nama Penyerah</span><span>:</span><span>{{nama_penyerah}}</span></div>
<div class="identitas-row"><span class="label">NIK / Identitas</span><span>:</span><span>{{nik_penyerah}}</span></div>
<div class="identitas-row"><span class="label">Alamat</span><span>:</span><span>{{alamat_penyerah}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENYERAH</strong>.</p>
<hr class="doc-divider-thin"/>

<p class="pasal">Pasal 1 — Identitas Barang Bukti Surat</p>
<div class="identitas-row"><span class="label">Jenis Surat</span><span>:</span><span>{{jenis_surat}}</span></div>
<div class="identitas-row"><span class="label">Nomor / Tanggal</span><span>:</span><span>{{nomor_tanggal_surat}}</span></div>
<div class="identitas-row"><span class="label">Pihak Pembuat</span><span>:</span><span>{{pihak_pembuat_surat}}</span></div>
<div class="identitas-row"><span class="label">Jumlah Lembar</span><span>:</span><span>{{jumlah_lembar}} lembar</span></div>
<div class="identitas-row"><span class="label">Kondisi Fisik</span><span>:</span><span>{{kondisi_surat}}</span></div>
<p class="indent">Dasar hukum: Pasal 184 ayat (1) huruf c KUHAP; Pasal 1866 KUHPerdata.</p>

<p class="pasal">Pasal 2 — Keaslian dan Cara Perolehan</p>
<p class="indent">Penyerah menyatakan bahwa surat di atas adalah <strong>{{status_keaslian}}</strong> yang diperoleh dengan cara: {{cara_perolehan}}. Penyerah bertanggung jawab atas kebenaran pernyataan ini dan bersedia menanggung akibat hukum jika pernyataan terbukti tidak benar.</p>

<p class="pasal">Pasal 3 — Penyimpanan</p>
<p class="indent">Barang bukti disimpan di <strong>{{tempat_penyimpanan}}</strong> dengan keamanan yang memadai guna menjaga integritas bukti. Barang bukti diberi label identifikasi dan dicatat dalam buku register barang bukti.</p>

${renderChainOfCustody(d)}
${renderPenutup(d)}`;
};

// ── Template: Bukti Elektronik ───────────────────────────
const TEMPLATE_BUKTI_ELEKTRONIK = (d) => {
  const tgl = formatDateID(d.tanggal_penerimaan);
  const nomor = d.nomor_bukti || '[nomor]';
  return `
${renderKop(d)}
<h1>Berita Acara Penerimaan dan Penyimpanan</h1>
<h2>Barang Bukti Elektronik</h2>
<p class="ba-nomor">Nomor: ${escHtml(nomor)}</p>
<hr class="doc-divider"/>
<p>Pada hari ini, <strong>${tgl}</strong>, bertempat di <strong>{{kota_pembuatan}}</strong>, yang bertanda tangan di bawah ini:</p>
<div class="identitas-row"><span class="label">Nama Advokat</span><span>:</span><span>{{nama_advokat}}</span></div>
<div class="identitas-row"><span class="label">No. KTA</span><span>:</span><span>{{nomor_kta_advokat}}</span></div>
<div class="identitas-row"><span class="label">Kantor Advokat</span><span>:</span><span>{{nama_kantor_advokat}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENERIMA</strong>, telah menerima barang bukti dari:</p>
<div class="identitas-row"><span class="label">Nama Penyerah</span><span>:</span><span>{{nama_penyerah}}</span></div>
<div class="identitas-row"><span class="label">NIK / Identitas</span><span>:</span><span>{{nik_penyerah}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENYERAH</strong>.</p>
<hr class="doc-divider-thin"/>

<p class="pasal">Pasal 1 — Identitas Barang Bukti Elektronik</p>
<div class="identitas-row"><span class="label">Jenis Bukti</span><span>:</span><span>{{jenis_bukti_elektronik}}</span></div>
<div class="identitas-row"><span class="label">Platform / Perangkat</span><span>:</span><span>{{platform_perangkat}}</span></div>
<div class="identitas-row"><span class="label">Hash / Checksum</span><span>:</span><span>{{hash_checksum}}</span></div>
<div class="identitas-row"><span class="label">Ukuran File</span><span>:</span><span>{{ukuran_file}}</span></div>
<div class="identitas-row"><span class="label">Tanggal Dibuat</span><span>:</span><span>{{tanggal_dibuat_file}}</span></div>
<p class="indent">Deskripsi: {{deskripsi_bukti}}</p>
<p class="indent">Dasar hukum: Pasal 184 ayat (1) KUHAP jo. Pasal 5 dan 11 UU No. 11 Tahun 2008 tentang ITE.</p>

<p class="pasal">Pasal 2 — Keaslian dan Cara Perolehan</p>
<p class="indent">Penyerah menyatakan bahwa bukti elektronik di atas diperoleh secara <strong>{{cara_perolehan_elektronik}}</strong>. Integritas data dijaga melalui nilai hash yang tercatat di atas. Penyerah bertanggung jawab atas kebenaran pernyataan ini.</p>

<p class="pasal">Pasal 3 — Penyimpanan Digital</p>
<p class="indent">Salinan bukti disimpan pada <strong>{{media_penyimpanan}}</strong> yang terenkripsi dan terlindungi dari akses tidak sah. Akses hanya diberikan kepada personel yang berwenang dengan pencatatan log akses.</p>

${renderChainOfCustody(d)}
${renderPenutup(d)}`;
};

// ── Template: Foto / Video / Rekaman ────────────────────
const TEMPLATE_FOTO_VIDEO = (d) => {
  const tgl = formatDateID(d.tanggal_penerimaan);
  const nomor = d.nomor_bukti || '[nomor]';
  return `
${renderKop(d)}
<h1>Berita Acara Penerimaan dan Penyimpanan</h1>
<h2>Barang Bukti Foto / Video / Rekaman</h2>
<p class="ba-nomor">Nomor: ${escHtml(nomor)}</p>
<hr class="doc-divider"/>
<p>Pada hari ini, <strong>${tgl}</strong>, bertempat di <strong>{{kota_pembuatan}}</strong>, yang bertanda tangan di bawah ini:</p>
<div class="identitas-row"><span class="label">Nama Advokat</span><span>:</span><span>{{nama_advokat}}</span></div>
<div class="identitas-row"><span class="label">No. KTA</span><span>:</span><span>{{nomor_kta_advokat}}</span></div>
<div class="identitas-row"><span class="label">Kantor Advokat</span><span>:</span><span>{{nama_kantor_advokat}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENERIMA</strong>, telah menerima barang bukti dari:</p>
<div class="identitas-row"><span class="label">Nama Penyerah</span><span>:</span><span>{{nama_penyerah}}</span></div>
<div class="identitas-row"><span class="label">NIK / Identitas</span><span>:</span><span>{{nik_penyerah}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENYERAH</strong>.</p>
<hr class="doc-divider-thin"/>

<p class="pasal">Pasal 1 — Identitas Barang Bukti Rekaman</p>
<div class="identitas-row"><span class="label">Jenis Media</span><span>:</span><span>{{jenis_media}}</span></div>
<div class="identitas-row"><span class="label">Format File</span><span>:</span><span>{{format_file}}</span></div>
<div class="identitas-row"><span class="label">Durasi / Jumlah</span><span>:</span><span>{{durasi_jumlah}}</span></div>
<div class="identitas-row"><span class="label">Tanggal/Waktu Rekam</span><span>:</span><span>{{tanggal_waktu_rekam}}</span></div>
<div class="identitas-row"><span class="label">Lokasi Pengambilan</span><span>:</span><span>{{lokasi_rekam}}</span></div>
<p class="indent">Deskripsi isi: {{deskripsi_isi_rekaman}}</p>
<p class="indent">Dasar hukum: Pasal 184 ayat (1) KUHAP jo. Pasal 5 UU No. 11 Tahun 2008 tentang ITE; rekaman sebagai alat bukti petunjuk.</p>

<p class="pasal">Pasal 2 — Keaslian, Keutuhan, dan Cara Perolehan</p>
<p class="indent">Penyerah menyatakan bahwa rekaman di atas adalah <strong>{{status_keaslian_rekaman}}</strong> (asli / salinan terverifikasi) yang diperoleh dengan cara: {{cara_perolehan_rekaman}}. Rekaman belum mengalami penyuntingan atau manipulasi sejak pengambilan.</p>

<p class="pasal">Pasal 3 — Penyimpanan Media</p>
<p class="indent">Media rekaman disimpan di <strong>{{tempat_penyimpanan_media}}</strong> dalam kondisi yang melindungi bukti dari kerusakan fisik, gangguan magnetik, dan akses tidak sah.</p>

${renderChainOfCustody(d)}
${renderPenutup(d)}`;
};

// ── Template: Barang Fisik ───────────────────────────────
const TEMPLATE_BARANG_FISIK = (d) => {
  const tgl = formatDateID(d.tanggal_penerimaan);
  const nomor = d.nomor_bukti || '[nomor]';
  const nilaiEstimasi = d.nilai_estimasi ? formatRupiah(d.nilai_estimasi) : '[nilai estimasi]';
  return `
${renderKop(d)}
<h1>Berita Acara Penerimaan dan Penyimpanan</h1>
<h2>Barang Bukti Fisik / Benda</h2>
<p class="ba-nomor">Nomor: ${escHtml(nomor)}</p>
<hr class="doc-divider"/>
<p>Pada hari ini, <strong>${tgl}</strong>, bertempat di <strong>{{kota_pembuatan}}</strong>, yang bertanda tangan di bawah ini:</p>
<div class="identitas-row"><span class="label">Nama Advokat</span><span>:</span><span>{{nama_advokat}}</span></div>
<div class="identitas-row"><span class="label">No. KTA</span><span>:</span><span>{{nomor_kta_advokat}}</span></div>
<div class="identitas-row"><span class="label">Kantor Advokat</span><span>:</span><span>{{nama_kantor_advokat}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENERIMA</strong>, telah menerima barang bukti dari:</p>
<div class="identitas-row"><span class="label">Nama Penyerah</span><span>:</span><span>{{nama_penyerah}}</span></div>
<div class="identitas-row"><span class="label">NIK / Identitas</span><span>:</span><span>{{nik_penyerah}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENYERAH</strong>.</p>
<hr class="doc-divider-thin"/>

<p class="pasal">Pasal 1 — Identitas Barang Bukti Fisik</p>
<div class="identitas-row"><span class="label">Nama Benda</span><span>:</span><span>{{nama_benda}}</span></div>
<div class="identitas-row"><span class="label">Merek / Tipe / Seri</span><span>:</span><span>{{merek_tipe_seri}}</span></div>
<div class="identitas-row"><span class="label">Warna / Ciri Fisik</span><span>:</span><span>{{ciri_fisik}}</span></div>
<div class="identitas-row"><span class="label">Jumlah / Satuan</span><span>:</span><span>{{jumlah_satuan}}</span></div>
<div class="identitas-row"><span class="label">Kondisi Saat Diterima</span><span>:</span><span>{{kondisi_benda}}</span></div>
<div class="identitas-row"><span class="label">Nilai Estimasi</span><span>:</span><span>${nilaiEstimasi}</span></div>
<p class="indent">Dasar hukum: Pasal 184 ayat (1) huruf b KUHAP; Pasal 39 dan 46 KUHAP.</p>

<p class="pasal">Pasal 2 — Keaslian dan Cara Perolehan</p>
<p class="indent">Penyerah menyatakan bahwa benda di atas diperoleh dengan cara: <strong>{{cara_perolehan_benda}}</strong>, dan merupakan benda yang berkaitan langsung dengan perkara {{kaitan_perkara}}. Penyerah bertanggung jawab penuh atas kebenaran pernyataan ini.</p>

<p class="pasal">Pasal 3 — Penyimpanan Fisik</p>
<p class="indent">Barang bukti disimpan dalam <strong>{{wadah_penyimpanan}}</strong> yang disegel, diberi label nomor bukti, dan ditempatkan di <strong>{{tempat_penyimpanan_fisik}}</strong>. Segel hanya dapat dibuka oleh Advokat atau pejabat berwenang dengan pencatatan.</p>

${renderChainOfCustody(d)}
${renderPenutup(d)}`;
};

// ── Template: Keterangan Saksi ───────────────────────────
const TEMPLATE_KETERANGAN_SAKSI = (d) => {
  const tgl = formatDateID(d.tanggal_penerimaan);
  const nomor = d.nomor_bukti || '[nomor]';
  return `
${renderKop(d)}
<h1>Berita Acara Penerimaan</h1>
<h2>Keterangan / Pernyataan Tertulis Saksi</h2>
<p class="ba-nomor">Nomor: ${escHtml(nomor)}</p>
<hr class="doc-divider"/>
<p>Pada hari ini, <strong>${tgl}</strong>, bertempat di <strong>{{kota_pembuatan}}</strong>, yang bertanda tangan di bawah ini:</p>
<div class="identitas-row"><span class="label">Nama Advokat</span><span>:</span><span>{{nama_advokat}}</span></div>
<div class="identitas-row"><span class="label">No. KTA</span><span>:</span><span>{{nomor_kta_advokat}}</span></div>
<div class="identitas-row"><span class="label">Kantor Advokat</span><span>:</span><span>{{nama_kantor_advokat}}</span></div>
<p>Selanjutnya disebut sebagai <strong>PENERIMA</strong>, telah menerima keterangan tertulis dari:</p>
<div class="identitas-row"><span class="label">Nama Saksi</span><span>:</span><span>{{nama_penyerah}}</span></div>
<div class="identitas-row"><span class="label">NIK</span><span>:</span><span>{{nik_penyerah}}</span></div>
<div class="identitas-row"><span class="label">Tempat, Tgl Lahir</span><span>:</span><span>{{tempat_lahir_saksi}}, {{tanggal_lahir_saksi}}</span></div>
<div class="identitas-row"><span class="label">Pekerjaan</span><span>:</span><span>{{pekerjaan_saksi}}</span></div>
<div class="identitas-row"><span class="label">Alamat</span><span>:</span><span>{{alamat_saksi}}</span></div>
<p>Selanjutnya disebut sebagai <strong>SAKSI</strong>.</p>
<hr class="doc-divider-thin"/>

<p class="pasal">Pasal 1 — Identitas dan Hubungan Saksi dengan Perkara</p>
<p class="indent">Saksi menyatakan bahwa dirinya mengetahui, melihat, dan/atau mendengar peristiwa yang berkaitan dengan perkara: <strong>{{kaitan_perkara_saksi}}</strong>. Saksi tidak termasuk dalam kelompok yang dilarang menjadi saksi sebagaimana dimaksud dalam Pasal 168 KUHAP.</p>
<p class="indent">Dasar hukum: Pasal 184 ayat (1) huruf a KUHAP; Pasal 1 angka 26–27 KUHAP.</p>

<p class="pasal">Pasal 2 — Pokok Keterangan Saksi</p>
<p class="indent">{{pokok_keterangan}}</p>

<p class="pasal">Pasal 3 — Pernyataan Kebenaran dan Kesediaan Bersaksi</p>
<p class="indent">Saksi menyatakan bahwa keterangan di atas diberikan dengan sebenar-benarnya, tanpa tekanan dari pihak mana pun, dan bersedia memberikan keterangan di bawah sumpah di hadapan persidangan apabila diperlukan. Apabila keterangan terbukti tidak benar, Saksi bersedia mempertanggungjawabkan secara hukum (Pasal 174 KUHAP).</p>

<p class="pasal">Pasal 4 — Penyimpanan Keterangan Tertulis</p>
<p class="indent">Keterangan tertulis ini disimpan di <strong>{{tempat_penyimpanan_keterangan}}</strong> dan dijaga kerahasiaannya. Salinan diserahkan kepada Saksi sebagai bukti telah memberikan keterangan.</p>

${renderChainOfCustody(d)}
${renderPenutup(d)}`;
};

/** Map bukti type id → template function */
const BA_TEMPLATES = {
  bukti_surat:        TEMPLATE_BUKTI_SURAT,
  bukti_elektronik:   TEMPLATE_BUKTI_ELEKTRONIK,
  foto_video:         TEMPLATE_FOTO_VIDEO,
  barang_fisik:       TEMPLATE_BARANG_FISIK,
  keterangan_saksi:   TEMPLATE_KETERANGAN_SAKSI,
};

/* ════════════════════════════════════════════════════════════
   4. WIZARD STEP DEFINITIONS
   Each step: title, desc, fields[]
   Field: id, label, type, placeholder, required, hint, validate
════════════════════════════════════════════════════════════ */

/** Common "Data Advokat & Dokumen" step (shared first step) */
const STEP_ADVOKAT = {
  title: 'Data Advokat & Dokumen',
  desc: 'Isi identitas advokat penerima dan data dokumen berita acara.',
  fields: [
    { id: 'nomor_bukti', label: 'Nomor Berita Acara', type: 'text', placeholder: 'Diisi otomatis / ketik manual', required: true, hint: 'Contoh: B.A.BS-001' },
    { id: 'tanggal_penerimaan', label: 'Tanggal Penerimaan', type: 'date', required: true, validate: 'date' },
    { id: 'kota_pembuatan', label: 'Kota Pembuatan', type: 'text', placeholder: 'Contoh: Jakarta', required: true },
    { id: 'nama_advokat', label: 'Nama Advokat', type: 'text', placeholder: 'Nama lengkap advokat', required: true },
    { id: 'nomor_kta_advokat', label: 'Nomor KTA Advokat', type: 'text', placeholder: 'Contoh: KTA-DKI-123/2024', required: true },
    { id: 'nama_kantor_advokat', label: 'Nama Kantor Advokat', type: 'text', placeholder: 'Contoh: Firm & Partners Law Office', required: true },
    { id: 'alamat_kantor', label: 'Alamat Kantor', type: 'textarea', placeholder: 'Jl. ..., Lantai ..., Kota ...', required: true },
  ],
};

/** Common "Data Penyerah" step */
const STEP_PENYERAH = {
  title: 'Data Penyerah Bukti',
  desc: 'Isi identitas pihak yang menyerahkan barang bukti kepada advokat.',
  fields: [
    { id: 'nama_penyerah', label: 'Nama Lengkap Penyerah', type: 'text', placeholder: 'Nama sesuai KTP', required: true },
    { id: 'nik_penyerah', label: 'NIK Penyerah', type: 'text', placeholder: '16 digit NIK', required: true, validate: 'nik', hint: 'Nomor Induk Kependudukan 16 digit.' },
    { id: 'alamat_penyerah', label: 'Alamat Penyerah', type: 'textarea', required: true },
  ],
};

/** Common "Penyimpanan" step */
const STEP_PENYIMPANAN = (extraFields = []) => ({
  title: 'Lokasi Penyimpanan',
  desc: 'Tentukan tempat dan cara penyimpanan barang bukti.',
  fields: [
    { id: 'tempat_penyimpanan', label: 'Tempat Penyimpanan', type: 'text', placeholder: 'Contoh: Brankas kantor / Cloud server terenkripsi', required: true },
    ...extraFields,
  ],
});

const WIZARD_STEPS = {
  bukti_surat: [
    STEP_ADVOKAT,
    STEP_PENYERAH,
    {
      title: 'Detail Bukti Surat',
      desc: 'Isi deskripsi lengkap surat yang diserahkan sebagai bukti.',
      fields: [
        { id: 'jenis_surat', label: 'Jenis Surat', type: 'text', placeholder: 'Contoh: Akta Perjanjian / Surat Kuasa / Nota', required: true },
        { id: 'nomor_tanggal_surat', label: 'Nomor dan Tanggal Surat', type: 'text', placeholder: 'Contoh: No. 001/HK/2024, 15 Jan 2024', required: true },
        { id: 'pihak_pembuat_surat', label: 'Pihak Pembuat / Penerbit Surat', type: 'text', required: true },
        { id: 'jumlah_lembar', label: 'Jumlah Lembar', type: 'text', placeholder: 'Contoh: 5', required: true },
        { id: 'kondisi_surat', label: 'Kondisi Fisik Surat', type: 'text', placeholder: 'Contoh: Baik, tidak robek, ada cap basah', required: true },
        { id: 'status_keaslian', label: 'Status Keaslian', type: 'text', placeholder: 'Contoh: Asli / Fotokopi legalisir', required: true },
        { id: 'cara_perolehan', label: 'Cara Perolehan Surat', type: 'textarea', placeholder: 'Contoh: Diserahkan langsung oleh pemilik / ditemukan di...', required: true },
      ],
    },
    STEP_PENYIMPANAN(),
  ],

  bukti_elektronik: [
    STEP_ADVOKAT,
    STEP_PENYERAH,
    {
      title: 'Detail Bukti Elektronik',
      desc: 'Isi informasi teknis dan deskripsi barang bukti elektronik.',
      fields: [
        { id: 'jenis_bukti_elektronik', label: 'Jenis Bukti Elektronik', type: 'text', placeholder: 'Contoh: Email / Tangkapan Layar / Log Server / Chat WhatsApp', required: true },
        { id: 'platform_perangkat', label: 'Platform / Perangkat', type: 'text', placeholder: 'Contoh: Gmail / iPhone 14 / Server AWS', required: true },
        { id: 'hash_checksum', label: 'Hash / Checksum (MD5/SHA256)', type: 'text', placeholder: 'Contoh: a1b2c3d4... (kosongkan jika tidak ada)', required: false, hint: 'Nilai hash membuktikan keutuhan file sejak diterima.' },
        { id: 'ukuran_file', label: 'Ukuran File', type: 'text', placeholder: 'Contoh: 2.4 MB / 150 halaman', required: false },
        { id: 'tanggal_dibuat_file', label: 'Tanggal/Waktu Dibuat File', type: 'text', placeholder: 'Contoh: 10 Maret 2024, 14:32 WIB', required: false },
        { id: 'deskripsi_bukti', label: 'Deskripsi Isi Bukti', type: 'textarea', placeholder: 'Jelaskan secara singkat isi atau relevansi bukti dengan perkara', required: true },
        { id: 'cara_perolehan_elektronik', label: 'Cara Perolehan', type: 'text', placeholder: 'Contoh: sah (lawful interception) / diberikan secara sukarela', required: true },
      ],
    },
    STEP_PENYIMPANAN([
      { id: 'media_penyimpanan', label: 'Media Penyimpanan Digital', type: 'text', placeholder: 'Contoh: Hard disk terenkripsi / Cloud privat', required: true },
    ]),
  ],

  foto_video: [
    STEP_ADVOKAT,
    STEP_PENYERAH,
    {
      title: 'Detail Bukti Rekaman',
      desc: 'Isi informasi tentang foto, video, atau rekaman audio yang diserahkan.',
      fields: [
        { id: 'jenis_media', label: 'Jenis Media', type: 'text', placeholder: 'Contoh: Foto / Video MP4 / Rekaman Audio', required: true },
        { id: 'format_file', label: 'Format File / Ekstensi', type: 'text', placeholder: 'Contoh: JPG, MP4, WAV, .AVI', required: true },
        { id: 'durasi_jumlah', label: 'Durasi / Jumlah File', type: 'text', placeholder: 'Contoh: 3 menit 20 detik / 15 foto', required: true },
        { id: 'tanggal_waktu_rekam', label: 'Tanggal dan Waktu Perekaman', type: 'text', placeholder: 'Contoh: 5 Februari 2024, 09.15 WIB', required: true },
        { id: 'lokasi_rekam', label: 'Lokasi Pengambilan', type: 'text', placeholder: 'Contoh: Jl. Sudirman No. 1, Jakarta', required: false },
        { id: 'deskripsi_isi_rekaman', label: 'Deskripsi Isi Rekaman', type: 'textarea', placeholder: 'Deskripsikan secara singkat apa yang terlihat/terdengar', required: true },
        { id: 'status_keaslian_rekaman', label: 'Status Keaslian', type: 'text', placeholder: 'Contoh: Asli / Salinan terverifikasi', required: true },
        { id: 'cara_perolehan_rekaman', label: 'Cara Perolehan', type: 'textarea', placeholder: 'Contoh: Diserahkan langsung / diunduh dari CCTV dengan izin', required: true },
      ],
    },
    STEP_PENYIMPANAN([
      { id: 'tempat_penyimpanan_media', label: 'Lokasi Penyimpanan Media', type: 'text', placeholder: 'Contoh: Hard disk kantor / NAS server', required: true },
    ]),
  ],

  barang_fisik: [
    STEP_ADVOKAT,
    STEP_PENYERAH,
    {
      title: 'Detail Barang Fisik',
      desc: 'Isi deskripsi lengkap benda fisik yang diserahkan sebagai bukti.',
      fields: [
        { id: 'nama_benda', label: 'Nama Benda', type: 'text', placeholder: 'Contoh: Ponsel / Dokumen Kontrak / Kunci', required: true },
        { id: 'merek_tipe_seri', label: 'Merek / Tipe / Nomor Seri', type: 'text', placeholder: 'Contoh: Samsung Galaxy S23 / SN: 123ABC', required: false },
        { id: 'ciri_fisik', label: 'Warna dan Ciri Fisik', type: 'text', placeholder: 'Contoh: Hitam, ada retakan di sudut kanan atas', required: true },
        { id: 'jumlah_satuan', label: 'Jumlah dan Satuan', type: 'text', placeholder: 'Contoh: 1 unit / 3 lembar', required: true },
        { id: 'kondisi_benda', label: 'Kondisi Saat Diterima', type: 'text', placeholder: 'Contoh: Baik / Rusak sebagian / Ada retakan', required: true },
        { id: 'nilai_estimasi', label: 'Nilai Estimasi (angka, opsional)', type: 'text', placeholder: 'Contoh: 5000000', required: false, validate: 'rupiah_optional', hint: 'Angka saja tanpa Rp. Kosongkan jika tidak diketahui.' },
        { id: 'kaitan_perkara', label: 'Kaitan dengan Perkara', type: 'textarea', placeholder: 'Jelaskan hubungan benda ini dengan perkara yang ditangani', required: true },
        { id: 'cara_perolehan_benda', label: 'Cara Perolehan', type: 'textarea', placeholder: 'Contoh: diserahkan secara sukarela oleh klien / ditemukan di TKP', required: true },
      ],
    },
    STEP_PENYIMPANAN([
      { id: 'wadah_penyimpanan', label: 'Wadah Penyimpanan', type: 'text', placeholder: 'Contoh: Kantong plastik tersegel / Kotak berlock', required: true },
      { id: 'tempat_penyimpanan_fisik', label: 'Lokasi Penyimpanan Fisik', type: 'text', placeholder: 'Contoh: Brankas lantai 2 kantor', required: true },
    ]),
  ],

  keterangan_saksi: [
    STEP_ADVOKAT,
    {
      title: 'Identitas Saksi',
      desc: 'Isi identitas lengkap saksi yang memberikan keterangan.',
      fields: [
        { id: 'nama_penyerah', label: 'Nama Lengkap Saksi', type: 'text', placeholder: 'Nama sesuai KTP', required: true },
        { id: 'nik_penyerah', label: 'NIK Saksi', type: 'text', placeholder: '16 digit NIK', required: true, validate: 'nik' },
        { id: 'tempat_lahir_saksi', label: 'Tempat Lahir', type: 'text', required: true },
        { id: 'tanggal_lahir_saksi', label: 'Tanggal Lahir', type: 'date', required: true, validate: 'date' },
        { id: 'pekerjaan_saksi', label: 'Pekerjaan', type: 'text', required: true },
        { id: 'alamat_saksi', label: 'Alamat Lengkap', type: 'textarea', required: true },
      ],
    },
    {
      title: 'Keterangan Saksi',
      desc: 'Isi keterangan dan relevansi saksi dengan perkara.',
      fields: [
        { id: 'kaitan_perkara_saksi', label: 'Kaitan Perkara', type: 'text', placeholder: 'Contoh: Perkara Gugatan Wanprestasi No. 123/Pdt.G/2024/PN.Jkt.Pst.', required: true },
        { id: 'pokok_keterangan', label: 'Pokok Keterangan Saksi', type: 'textarea', placeholder: 'Tulis pokok keterangan saksi yang relevan dengan perkara...', required: true },
        { id: 'tempat_penyimpanan_keterangan', label: 'Tempat Penyimpanan Dokumen Keterangan', type: 'text', placeholder: 'Contoh: Map perkara / brankas kantor', required: true },
      ],
    },
  ],
};

/* ════════════════════════════════════════════════════════════
   5. APP STATE & FAQ DATA
════════════════════════════════════════════════════════════ */
const state = {
  currentBuktiId: null, // active evidence type id
  currentStep:    0,    // 0-based step index
  formData:       {},   // { fieldId: value }
};

const FAQ_DATA = [
  { q: 'Apakah berita acara dari EviTrack sah secara hukum?', a: 'Berita acara yang dihasilkan EviTrack adalah <strong>draf umum</strong>. Agar sah dan mengikat, dokumen perlu ditandatangani oleh para pihak. Untuk keperluan persidangan, sebaiknya diverifikasi oleh advokat atau notaris berwenang.' },
  { q: 'Apakah data saya disimpan di server EviTrack?', a: 'Tidak. EviTrack bekerja sepenuhnya di peramban (browser) Anda. Semua data, termasuk daftar barang bukti, tersimpan di <em>localStorage</em> perangkat Anda dan tidak dikirim ke server mana pun.' },
  { q: 'Apa itu Chain of Custody dan mengapa penting?', a: '<em>Chain of Custody</em> (rantai penguasaan) adalah catatan kronologis tentang siapa yang memegang, memindahkan, atau mengakses barang bukti. Ini krusial dalam persidangan untuk membuktikan bahwa bukti tidak dimanipulasi sejak diperoleh.' },
  { q: 'Bagaimana cara mencetak berita acara sebagai PDF?', a: 'Pada langkah terakhir, klik tombol <strong>"Cetak / PDF"</strong>. Dialog cetak browser akan muncul — pilih "Save as PDF" atau "Microsoft Print to PDF". Hanya konten berita acara yang akan tercetak.' },
  { q: 'Bisakah saya mengedit berita acara setelah selesai?', a: 'Ya. Klik tombol Aksi pada daftar bukti, pilih "Edit Ulang" untuk membuka kembali wizard dengan data yang tersimpan. Anda juga dapat kembali ke langkah sebelumnya selama wizard masih terbuka.' },
  { q: 'Apakah aplikasi ini cocok untuk persidangan pidana dan perdata?', a: 'Template yang tersedia dirancang mengacu pada KUHAP (pidana) dan KUHPerdata (perdata). Namun, selalu disarankan untuk menyesuaikan dengan ketentuan hakim atau majelis yang menangani perkara spesifik Anda.' },
];

/* ════════════════════════════════════════════════════════════
   6. NAVBAR & MOBILE MENU
════════════════════════════════════════════════════════════ */
function initNavbar() {
  const hamburger = document.getElementById('hamburger-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  hamburger.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
  mobileMenu.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => mobileMenu.classList.add('hidden'))
  );
}

/* ════════════════════════════════════════════════════════════
   7. FAQ ACCORDION
════════════════════════════════════════════════════════════ */
function initFaq() {
  const container = document.getElementById('faq-list');
  if (!container) return;
  FAQ_DATA.forEach((item, i) => {
    const el = document.createElement('div');
    el.className = 'faq-item';
    el.innerHTML = `
      <button class="faq-question" aria-expanded="false" aria-controls="faq-a-${i}">
        <span>${item.q}</span>
        <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f2d5c" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="faq-answer" id="faq-a-${i}">
        <div class="faq-answer-inner">${item.a}</div>
      </div>`;
    const btn = el.querySelector('.faq-question');
    const ans = el.querySelector('.faq-answer');
    btn.addEventListener('click', () => {
      const isOpen = el.classList.contains('open');
      container.querySelectorAll('.faq-item.open').forEach(o => {
        o.classList.remove('open');
        o.querySelector('.faq-answer').style.maxHeight = '0';
        o.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        el.classList.add('open');
        ans.style.maxHeight = ans.scrollHeight + 'px';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
    container.appendChild(el);
  });
}

/* ════════════════════════════════════════════════════════════
   8. EVIDENCE TYPE CARDS RENDERER
════════════════════════════════════════════════════════════ */
function renderBuktiCards() {
  const container = document.getElementById('bukti-cards');
  if (!container) return;
  BUKTI_TYPES.forEach(bukti => {
    const card = document.createElement('article');
    card.className = `bg-white rounded-2xl border ${bukti.border} shadow-sm p-6 flex flex-col gap-4 group hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer`;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `Catat ${bukti.label}`);
    card.innerHTML = `
      <div class="w-14 h-14 ${bukti.bg} rounded-xl flex items-center justify-center ${bukti.color} group-hover:scale-105 transition-transform flex-shrink-0">
        ${bukti.iconSvg}
      </div>
      <div class="flex-1">
        <h3 class="font-serif font-bold text-navy text-base mb-1">${bukti.label}</h3>
        <p class="text-gray-500 text-sm leading-relaxed">${bukti.desc}</p>
        <p class="text-xs text-gray-400 mt-2 italic">${bukti.dasar_hukum}</p>
      </div>
      <div class="flex items-center justify-between pt-2 border-t border-gray-100">
        <span class="text-xs text-gray-400">${WIZARD_STEPS[bukti.id].length} langkah</span>
        <span class="inline-flex items-center gap-1 text-sm font-semibold text-navy group-hover:text-gold transition-colors">
          Catat Sekarang
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </span>
      </div>`;
    card.addEventListener('click', () => openWizard(bukti.id));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWizard(bukti.id); } });
    container.appendChild(card);
  });
}

/* ════════════════════════════════════════════════════════════
   9. WIZARD: OPEN / CLOSE / NAVIGATE
════════════════════════════════════════════════════════════ */
function openWizard(buktiId, restoreData = null) {
  state.currentBuktiId = buktiId;
  state.currentStep    = 0;
  state.formData       = restoreData || loadProgress(buktiId) || {};

  // Auto-fill nomor bukti if empty
  if (!state.formData.nomor_bukti) {
    state.formData.nomor_bukti = generateNomorBukti(buktiId);
  }

  const bukti = BUKTI_TYPES.find(b => b.id === buktiId);
  const steps = WIZARD_STEPS[buktiId];

  document.getElementById('wizard-title').textContent = `Berita Acara — ${bukti.label}`;
  document.getElementById('wizard-bukti-icon').innerHTML = bukti.iconSvg;

  // Build step pills
  const indEl = document.getElementById('step-indicators');
  indEl.innerHTML = '';
  steps.forEach((s, i) => {
    const pill = document.createElement('span');
    pill.className = 'step-pill';
    pill.dataset.step = i;
    pill.textContent = `${i + 1}. ${s.title}`;
    indEl.appendChild(pill);
  });

  document.getElementById('wizard-overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  renderStep();
}

function closeWizard() {
  document.getElementById('wizard-overlay').classList.add('hidden');
  document.body.style.overflow = '';
}

function renderStep() {
  const buktiId  = state.currentBuktiId;
  const steps    = WIZARD_STEPS[buktiId];
  const stepIdx  = state.currentStep;
  const step     = steps[stepIdx];
  const total    = steps.length;
  const isFirst  = stepIdx === 0;
  const isLast   = stepIdx === total - 1;

  // Progress bar
  document.getElementById('progress-bar').style.width = ((stepIdx / total) * 100) + '%';
  document.getElementById('progress-current').textContent = stepIdx + 1;
  document.getElementById('progress-total').textContent = total;

  // Step pills
  document.querySelectorAll('.step-pill').forEach((pill, i) => {
    pill.className = 'step-pill';
    if (i < stepIdx) pill.classList.add('done');
    else if (i === stepIdx) pill.classList.add('active');
  });

  document.getElementById('wizard-step-title').textContent = step.title;
  document.getElementById('wizard-step-desc').textContent  = step.desc;

  renderFields(step.fields);

  document.getElementById('btn-prev').disabled = isFirst;
  document.getElementById('btn-next').classList.toggle('hidden', isLast);
  ['btn-copy','btn-print','btn-save-list'].forEach(id =>
    document.getElementById(id).classList.toggle('hidden', !isLast)
  );

  updatePreview();
  document.getElementById('form-panel').scrollTop = 0;
}

document.getElementById('btn-next').addEventListener('click', () => {
  if (!validateCurrentStep()) return;
  collectFormData();
  saveProgress(state.currentBuktiId, state.formData);
  state.currentStep++;
  renderStep();
});

document.getElementById('btn-prev').addEventListener('click', () => {
  collectFormData();
  saveProgress(state.currentBuktiId, state.formData);
  state.currentStep = Math.max(0, state.currentStep - 1);
  renderStep();
});

document.getElementById('close-wizard-btn').addEventListener('click', closeWizard);
document.getElementById('wizard-backdrop').addEventListener('click', closeWizard);

/* ════════════════════════════════════════════════════════════
   10. FORM FIELD RENDERER
════════════════════════════════════════════════════════════ */
function renderFields(fields) {
  const container = document.getElementById('wizard-fields');
  container.innerHTML = '';
  fields.forEach(field => {
    const wrapper   = document.createElement('div');
    const savedVal  = state.formData[field.id] || '';
    let inputHtml;

    if (field.type === 'textarea') {
      inputHtml = `<textarea id="field-${field.id}" name="${field.id}" class="wizard-textarea" placeholder="${field.placeholder || ''}" rows="3">${escHtml(savedVal)}</textarea>`;
    } else {
      inputHtml = `<input type="${field.type}" id="field-${field.id}" name="${field.id}" class="wizard-input" placeholder="${field.placeholder || ''}" value="${escHtml(savedVal)}" autocomplete="off" />`;
    }

    wrapper.innerHTML = `
      <div>
        <label class="wizard-label" for="field-${field.id}">${field.label}${field.required ? '<span class="req">*</span>' : ''}</label>
        ${inputHtml}
        ${field.hint ? `<span class="wizard-hint">${field.hint}</span>` : ''}
        <span class="field-error" id="err-${field.id}"></span>
      </div>`;
    container.appendChild(wrapper);

    const el = document.getElementById(`field-${field.id}`);
    el.addEventListener('input', () => {
      state.formData[field.id] = el.value;
      updatePreview();
    });
  });
}

function collectFormData() {
  const steps  = WIZARD_STEPS[state.currentBuktiId];
  const fields = steps[state.currentStep].fields;
  fields.forEach(field => {
    const el = document.getElementById(`field-${field.id}`);
    if (el) state.formData[field.id] = el.value;
  });
}

/* ════════════════════════════════════════════════════════════
   11. INPUT VALIDATION
════════════════════════════════════════════════════════════ */
const VALIDATORS = {
  nik: (val) => {
    if (!/^\d{16}$/.test(val.replace(/\s/g, ''))) return 'NIK harus tepat 16 digit angka.';
    return null;
  },
  date: (val) => {
    if (!val) return 'Tanggal tidak valid.';
    if (isNaN(new Date(val).getTime())) return 'Format tanggal tidak valid.';
    return null;
  },
  rupiah: (val) => {
    const num = String(val).replace(/\D/g, '');
    if (!num || isNaN(Number(num)) || Number(num) <= 0) return 'Masukkan angka nominal yang valid.';
    return null;
  },
  rupiah_optional: (val) => {
    if (!val || val.trim() === '') return null; // optional — skip if empty
    const num = String(val).replace(/\D/g, '');
    if (!num || isNaN(Number(num)) || Number(num) <= 0) return 'Jika diisi, masukkan angka nominal yang valid.';
    return null;
  },
};

function validateCurrentStep() {
  const steps  = WIZARD_STEPS[state.currentBuktiId];
  const fields = steps[state.currentStep].fields;
  let valid = true;

  fields.forEach(field => {
    const el    = document.getElementById(`field-${field.id}`);
    const errEl = document.getElementById(`err-${field.id}`);
    if (!el || !errEl) return;

    const val = el.value.trim();
    let errorMsg = null;

    if (field.required && val === '') {
      errorMsg = 'Kolom ini wajib diisi.';
    }
    if (!errorMsg && val !== '' && field.validate && VALIDATORS[field.validate]) {
      errorMsg = VALIDATORS[field.validate](val);
    }

    if (errorMsg) {
      errEl.textContent = errorMsg;
      el.classList.add('error');
      valid = false;
    } else {
      errEl.textContent = '';
      el.classList.remove('error');
    }
  });

  if (!valid) {
    const firstErr = document.querySelector('.wizard-input.error, .wizard-textarea.error');
    if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  return valid;
}

/* ════════════════════════════════════════════════════════════
   12. LIVE PREVIEW (BERITA ACARA) RENDERER
════════════════════════════════════════════════════════════ */
function updatePreview() {
  const previewEl = document.getElementById('doc-preview');
  if (!state.currentBuktiId) return;
  const templateFn = BA_TEMPLATES[state.currentBuktiId];
  if (!templateFn) return;
  const rawHtml = templateFn(state.formData);
  previewEl.innerHTML = replaceVars(rawHtml, state.formData);
}

/* ════════════════════════════════════════════════════════════
   13. LOCALSTORAGE: SAVE & RESTORE PROGRESS
════════════════════════════════════════════════════════════ */
const LS_PROGRESS = 'suratku_bb_progress_';
const LS_LIST     = 'suratku_bb_list';

function saveProgress(buktiId, data) {
  try { localStorage.setItem(LS_PROGRESS + buktiId, JSON.stringify(data)); } catch(e) {}
}
function loadProgress(buktiId) {
  try { const r = localStorage.getItem(LS_PROGRESS + buktiId); return r ? JSON.parse(r) : null; } catch(e) { return null; }
}

/* ════════════════════════════════════════════════════════════
   14. EVIDENCE LIST — Save, Render, Delete
════════════════════════════════════════════════════════════ */
function loadBuktiList() {
  try { const r = localStorage.getItem(LS_LIST); return r ? JSON.parse(r) : []; } catch(e) { return []; }
}
function saveBuktiList(list) {
  try { localStorage.setItem(LS_LIST, JSON.stringify(list)); } catch(e) {}
}

/** Save current wizard data to the evidence list */
document.getElementById('btn-save-list').addEventListener('click', () => {
  collectFormData();
  const data   = { ...state.formData };
  const bukti  = BUKTI_TYPES.find(b => b.id === state.currentBuktiId);
  const list   = loadBuktiList();

  // Check for duplicate nomor_bukti
  const existing = list.findIndex(item => item.nomor_bukti === data.nomor_bukti);
  const entry = {
    id:          Date.now(),
    jenis_id:    state.currentBuktiId,
    jenis_label: bukti.label,
    nomor_bukti: data.nomor_bukti || generateNomorBukti(state.currentBuktiId),
    deskripsi:   data.nama_benda || data.jenis_surat || data.jenis_bukti_elektronik || data.jenis_media || data.kaitan_perkara_saksi || '—',
    penyerah:    data.nama_penyerah || '—',
    tanggal:     data.tanggal_penerimaan || '—',
    formData:    data,
  };

  if (existing >= 0) {
    list[existing] = entry; // overwrite
    showToast('Data bukti diperbarui di daftar.', 'success');
  } else {
    list.push(entry);
    showToast('Barang bukti berhasil disimpan ke daftar!', 'success');
  }

  saveBuktiList(list);
  renderBuktiList();
  closeWizard();
});

/** Render the saved evidence list table */
function renderBuktiList() {
  const list        = loadBuktiList();
  const totalEl     = document.getElementById('total-bukti');
  const emptyEl     = document.getElementById('bukti-list-empty');
  const tableEl     = document.getElementById('bukti-list-table');
  const tbody       = document.getElementById('bukti-tbody');

  totalEl.textContent = list.length;

  if (list.length === 0) {
    emptyEl.classList.remove('hidden');
    tableEl.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  tableEl.classList.remove('hidden');
  tbody.innerHTML = '';

  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-gray-50 text-sm';
    const tglFormatted = item.tanggal ? formatDateID(item.tanggal) : '—';
    tr.innerHTML = `
      <td class="px-5 py-3.5 font-semibold text-navy whitespace-nowrap">${escHtml(item.nomor_bukti)}</td>
      <td class="px-5 py-3.5 whitespace-nowrap">
        <span class="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-navy/10 text-navy">${escHtml(item.jenis_label)}</span>
      </td>
      <td class="px-5 py-3.5 text-gray-700 max-w-xs truncate">${escHtml(item.deskripsi)}</td>
      <td class="px-5 py-3.5 text-gray-600 whitespace-nowrap">${escHtml(item.penyerah)}</td>
      <td class="px-5 py-3.5 text-gray-500 whitespace-nowrap text-xs">${escHtml(tglFormatted)}</td>
      <td class="px-5 py-3.5 whitespace-nowrap">
        <div class="flex items-center gap-2">
          <button onclick="reopenBukti(${item.id})" title="Edit Ulang" class="text-navy hover:text-gold transition-colors p-1.5 rounded hover:bg-navy/5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button onclick="printBukti(${item.id})" title="Cetak" class="text-gold hover:text-gold-dark transition-colors p-1.5 rounded hover:bg-gold/5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          </button>
          <button onclick="deleteBukti(${item.id})" title="Hapus" class="text-red-500 hover:text-red-700 transition-colors p-1.5 rounded hover:bg-red-50">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      </td>`;
    tbody.appendChild(tr);
  });
}

/** Re-open wizard to edit an existing entry */
function reopenBukti(id) {
  const list = loadBuktiList();
  const item = list.find(b => b.id === id);
  if (!item) return;
  openWizard(item.jenis_id, item.formData);
}

/** Print a saved evidence entry */
function printBukti(id) {
  const list = loadBuktiList();
  const item = list.find(b => b.id === id);
  if (!item) return;
  const templateFn = BA_TEMPLATES[item.jenis_id];
  if (!templateFn) return;
  const rawHtml = templateFn(item.formData);
  const rendered = replaceVars(rawHtml, item.formData);
  triggerPrint(rendered);
}

/** Delete a single entry from the list */
function deleteBukti(id) {
  if (!confirm('Hapus data barang bukti ini dari daftar?')) return;
  let list = loadBuktiList();
  list = list.filter(b => b.id !== id);
  saveBuktiList(list);
  renderBuktiList();
  showToast('Data barang bukti dihapus.', 'warn');
}

// Clear all evidence
document.getElementById('btn-clear-all').addEventListener('click', () => {
  if (!confirm('Hapus semua data barang bukti dari daftar? Tindakan ini tidak dapat dibatalkan.')) return;
  saveBuktiList([]);
  renderBuktiList();
  showToast('Seluruh data daftar bukti dihapus.', 'warn');
});

// Make list functions accessible globally for inline onclick
window.reopenBukti  = reopenBukti;
window.printBukti   = printBukti;
window.deleteBukti  = deleteBukti;

/* ════════════════════════════════════════════════════════════
   15. PRINT & COPY FEATURES
════════════════════════════════════════════════════════════ */
function triggerPrint(html) {
  const existing = document.getElementById('print-area');
  if (existing) existing.remove();

  const printDiv = document.createElement('div');
  printDiv.id = 'print-area';
  printDiv.innerHTML = html + `
    <hr style="border-top:1px dashed #999;margin-top:36px;"/>
    <p style="font-size:9pt;color:#888;text-align:center;font-style:italic;margin-top:6pt;">
      Berita acara ini dihasilkan oleh EviTrack (evitrack.id). Hanyalah draf umum — belum mengikat secara hukum.
      Harap ditinjau oleh advokat atau notaris sebelum digunakan.
    </p>`;
  document.body.appendChild(printDiv);
  window.print();
  setTimeout(() => { const pa = document.getElementById('print-area'); if (pa) pa.remove(); }, 1500);
}

document.getElementById('btn-print').addEventListener('click', () => {
  const previewEl = document.getElementById('doc-preview');
  if (!previewEl || !previewEl.innerHTML.trim()) {
    showToast('Dokumen belum siap untuk dicetak.', 'warn');
    return;
  }
  triggerPrint(previewEl.innerHTML);
});

document.getElementById('btn-copy').addEventListener('click', () => {
  const previewEl = document.getElementById('doc-preview');
  const text      = previewEl ? (previewEl.innerText || previewEl.textContent || '').trim() : '';
  if (!text) { showToast('Dokumen belum siap untuk disalin.', 'warn'); return; }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(()  => showToast('Teks berita acara berhasil disalin!', 'success'))
      .catch(()  => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
});

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;';
  document.body.appendChild(ta);
  ta.focus(); ta.select();
  try { document.execCommand('copy'); showToast('Teks berhasil disalin!', 'success'); }
  catch(e) { showToast('Gagal menyalin teks. Pilih teks secara manual.', 'warn'); }
  document.body.removeChild(ta);
}

/* ════════════════════════════════════════════════════════════
   16. TOAST NOTIFICATION
════════════════════════════════════════════════════════════ */
let toastTimer = null;
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const msg   = document.getElementById('toast-msg');
  const icon  = document.getElementById('toast-icon');

  msg.textContent = message;
  if (type === 'warn') {
    icon.setAttribute('stroke', '#f59e0b');
    icon.innerHTML = '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>';
  } else {
    icon.setAttribute('stroke', '#22c55e');
    icon.innerHTML = '<polyline points="20 6 9 17 4 12"/>';
  }
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ════════════════════════════════════════════════════════════
   17. INIT
════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  renderBuktiCards();
  initFaq();
  renderBuktiList();

  // Escape closes wizard
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeWizard();
  });
});
