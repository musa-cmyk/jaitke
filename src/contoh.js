// Data fiktif untuk halaman contoh. Gambar digambar dengan kode, bukan foto orang.
const gambar = (latar, kain, hias, bentuk) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640"><defs><pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M13 4v18M4 13h18" stroke="${hias}" stroke-width="2.4" stroke-linecap="round"/></pattern></defs><rect width="480" height="640" fill="${latar}"/><path d="M240 62v26M150 124q90-54 180 0" fill="none" stroke="#22305C" stroke-width="6" stroke-linecap="round"/>${bentuk(kain, hias)}</svg>`);
const badan = (k, d, isi = '') => `<path d="${d}" fill="${k}"/><path d="${d}" fill="url(#p)" opacity=".5"/>${isi}`;
const jahit = (d, h) => `<path d="${d}" fill="none" stroke="${h}" stroke-width="3.5" stroke-dasharray="11 8" stroke-linecap="round"/>`;
const GAMIS = (k, h) => badan(k, 'M196 116Q240 146 284 116L352 148 392 330 346 340 322 236Q326 400 372 574H108Q154 400 158 236L134 340 88 330 128 148Z', jahit('M124 550Q240 566 356 550M240 140V300', h));
const KEBAYA = (k, h) => badan(k, 'M200 116L240 210 280 116 350 146 396 344 350 356 318 238 334 420Q286 396 240 430 194 396 146 420L162 238 130 356 84 344 130 146Z', jahit('M206 132L240 214 274 132M240 220V408', h)) + `<circle cx="240" cy="262" r="7" fill="${h}"/><circle cx="240" cy="312" r="7" fill="${h}"/>`;
const KEMEJA = (k, h) => badan(k, 'M196 116L240 150 284 116 354 144 398 262 342 288 322 244V480H158V244L138 288 82 262 126 144Z', jahit('M240 156V472M166 462H314M268 220H306V268H268Z', h));
const ROK = (k, h) => badan(k, 'M168 128H312L322 172Q364 370 388 548H92Q116 370 158 172Z', jahit('M162 176H318M204 190Q184 370 176 536M276 190Q296 370 304 536', h));
const CELANA = (k, h) => badan(k, 'M160 128H320L346 566H260L240 262 220 566H134Z', jahit('M158 164H322M150 548H214M266 548H332', h));
const polos = b => (k, h) => b(k, h).replace(/<path[^>]*url\(#p\)[^>]*>/, '');
const DIPESAN = { 'contoh-1': 9, 'contoh-2': 4, 'contoh-3': 12, 'contoh-5': 2 };
const m = (id, nama, kategori, ongkosMulai, catatan, ...g) => ({ id, nama, kategori, ongkosMulai, catatan, dipesan: DIPESAN[id] ?? 0, foto: g.map(x => ({ b: x, k: x })) });
export const CONTOH = {
  profil: { nama: 'Jahit Bu Siti', namaTampilan: 'Jahit Bu Siti', daerah: 'Desa Contoh', wa: '', status: 'buka', lamaHari: 7, tentang: 'Menerima jahitan gamis, kebaya, seragam, dan permak. Kain bisa bawa sendiri atau dibelikan.' },
  testimoni: [{ nama: 'Pelanggan contoh A', isi: 'Jahitannya rapi dan pas di badan. Selesai sebelum hari acara.', model: 'contoh-1' }, { nama: 'Pelanggan contoh B', isi: 'Seragam satu kantor ukurannya cocok semua.', model: 'contoh-3' }],
  model: [
    m('contoh-1', 'Gamis motif silang', 'Gamis', 150000, 'Resleting depan, ramah ibu menyusui. Kain sekitar 2,5 meter.', gambar('#E9DCC3', '#22305C', '#EE9A5D', GAMIS), gambar('#F1E8D6', '#7A3B1E', '#F1D9A7', GAMIS)),
    m('contoh-2', 'Kebaya kutubaru', 'Kebaya', 200000, 'Bisa dengan furing. Pengerjaan sekitar 10 hari.', gambar('#D9DDD0', '#A8442A', '#F6DDB2', KEBAYA)),
    m('contoh-3', 'Seragam batik kantor', 'Seragam', 110000, 'Pesanan 10 potong ke atas bisa dibicarakan.', gambar('#EFE3CF', '#3B5B57', '#E8C88F', KEMEJA)),
    m('contoh-4', 'Rok lilit panjang', 'Rok', 85000, '', gambar('#E3D3C0', '#C8612B', '#FBE3C4', ROK)),
    m('contoh-5', 'Kemeja lengan pendek', 'Kemeja', 95000, 'Tersedia pilihan kerah biasa atau koko.', gambar('#DCE0E6', '#F7F1E4', '#22305C', polos(KEMEJA))),
    m('contoh-6', 'Celana kain', 'Celana', null, 'Ongkos menyesuaikan jenis kain.', gambar('#EADFCB', '#4A4F63', '#E9A467', polos(CELANA)))
  ]
};
