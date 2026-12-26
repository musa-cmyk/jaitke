// Data fiktif untuk katalog contoh dan ruang penjahit contoh: seperti usaha yang sudah ramai dipakai setahun.
// Gambar digambar dengan kode, bukan foto orang. Nama, ucapan, dan angkanya karangan.
import { susunKatalog, geserBulan, hariIni } from './lib/aturan.js';
const gambar = (latar, kain, hias, bentuk) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640" width="960" height="1280"><defs><pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M13 4v18M4 13h18" stroke="${hias}" stroke-width="2.4" stroke-linecap="round"/></pattern></defs><rect width="480" height="640" fill="${latar}"/><path d="M240 62v26M150 124q90-54 180 0" fill="none" stroke="#22305C" stroke-width="6" stroke-linecap="round"/>${bentuk(kain, hias)}</svg>`);
const badan = (k, d, isi = '') => `<path d="${d}" fill="${k}"/><path d="${d}" fill="url(#p)" opacity=".5"/>${isi}`;
const jahit = (d, h) => `<path d="${d}" fill="none" stroke="${h}" stroke-width="3.5" stroke-dasharray="11 8" stroke-linecap="round"/>`;
const GAMIS = (k, h) => badan(k, 'M196 116Q240 146 284 116L352 148 392 330 346 340 322 236Q326 400 372 574H108Q154 400 158 236L134 340 88 330 128 148Z', jahit('M124 550Q240 566 356 550M240 140V300', h));
const KEBAYA = (k, h) => badan(k, 'M200 116L240 210 280 116 350 146 396 344 350 356 318 238 334 420Q286 396 240 430 194 396 146 420L162 238 130 356 84 344 130 146Z', jahit('M206 132L240 214 274 132M240 220V408', h)) + `<circle cx="240" cy="262" r="7" fill="${h}"/><circle cx="240" cy="312" r="7" fill="${h}"/>`;
const KEMEJA = (k, h) => badan(k, 'M196 116L240 150 284 116 354 144 398 262 342 288 322 244V480H158V244L138 288 82 262 126 144Z', jahit('M240 156V472M166 462H314M268 220H306V268H268Z', h));
const ROK = (k, h) => badan(k, 'M168 128H312L322 172Q364 370 388 548H92Q116 370 158 172Z', jahit('M162 176H318M204 190Q184 370 176 536M276 190Q296 370 304 536', h));
const CELANA = (k, h) => badan(k, 'M160 128H320L346 566H260L240 262 220 566H134Z', jahit('M158 164H322M150 548H214M266 548H332', h));
const polos = b => (k, h) => b(k, h).replace(/<path[^>]*url\(#p\)[^>]*>/, '');
const ANAK = (k, h) => `<g transform="translate(0 -72)">${badan(k, 'M204 190Q240 212 276 190L336 214 366 326 326 338 308 268 344 500H136L172 268 154 338 114 326 144 214Z', jahit('M146 476H334M240 212V300', h))}</g>`;
const JAKET = (k, h) => badan(k, 'M190 112L240 140 290 112 360 142 404 330 352 350 330 250V470H150V250L128 350 76 330 120 142Z', jahit('M240 142V466M158 440H322M178 330H222V390H178ZM258 330H302V390H258Z', h));
const TUNIK = (k, h) => badan(k, 'M198 116Q240 140 282 116L350 146 392 336 348 346 322 240 350 470H130L158 240 132 346 88 336 130 146Z', jahit('M136 448H344M240 136V250M170 300Q240 316 310 300', h));
const MODEL = [
  ['Gamis motif silang', 'Gamis', 150000, 'Resleting depan, ramah ibu menyusui. Kain sekitar 2,5 meter.', 9, ['#E9DCC3', '#22305C', '#EE9A5D', GAMIS], ['#F1E8D6', '#7A3B1E', '#F1D9A7', GAMIS]],
  ['Kebaya kutubaru', 'Kebaya', 200000, 'Bisa dengan furing. Pengerjaan sekitar 10 hari.', 14, ['#D9DDD0', '#A8442A', '#F6DDB2', KEBAYA]],
  ['Seragam batik kantor', 'Seragam', 110000, 'Pesanan 10 potong ke atas bisa dibicarakan.', 32, ['#EFE3CF', '#3B5B57', '#E8C88F', KEMEJA]],
  ['Rok lilit panjang', 'Rok', 85000, '', 6, ['#E3D3C0', '#C8612B', '#FBE3C4', ROK]],
  ['Kemeja lengan pendek', 'Kemeja', 95000, 'Tersedia pilihan kerah biasa atau koko.', 11, ['#DCE0E6', '#F7F1E4', '#22305C', polos(KEMEJA)]],
  ['Celana kain', 'Celana', null, 'Ongkos menyesuaikan jenis kain.', 7, ['#EADFCB', '#4A4F63', '#E9A467', polos(CELANA)]],
  ['Gamis anak pesta', 'Anak', 90000, 'Ukuran usia 3 sampai 10 tahun.', 8, ['#E6DDE4', '#8C4A6B', '#F4D6C2', ANAK]],
  ['Tunik kerja', 'Gamis', 120000, 'Panjang sampai lutut, bisa pakai saku samping.', 5, ['#DDE3DA', '#2F6B5E', '#F0D9A8', TUNIK]],
  ['Jaket komunitas', 'Lainnya', 175000, 'Minimal 5 potong. Bordir nama ditanyakan dulu.', 10, ['#E2E0D6', '#3A3F52', '#EE9A5D', polos(JAKET)]],
  ['Kebaya wisuda', 'Kebaya', 225000, 'Sebaiknya pesan sebulan sebelum acara.', 18, ['#EBDDD0', '#5B4A8A', '#F3D7B0', KEBAYA]],
  ['Seragam pengajian', 'Seragam', 130000, 'Kain bisa dibelikan supaya warnanya sama.', 24, ['#DFE5E3', '#1F6F78', '#F5E1B8', GAMIS]],
  ['Rok sekolah', 'Rok', 60000, 'Panjang dan lingkar pinggang diukur di tempat.', 13, ['#E5DFD0', '#5A6B8C', '#F2E6CB', polos(ROK)]],
  ['Koko lengan panjang', 'Kemeja', 115000, '', 9, ['#E8E1D1', '#6E7F5B', '#F8EFD8', KEMEJA]],
  ['Celana kulot', 'Celana', 80000, 'Karet di belakang, nyaman untuk harian.', 4, ['#E7D9CC', '#9A5A3C', '#F6DFC0', CELANA]],
  ['Baju keluarga lebaran', 'Seragam', 140000, 'Harga per potong. Pesan paling lambat awal Ramadan.', 27, ['#DDE0D0', '#7C6A2E', '#F7E7BE', TUNIK]],
  ['Seragam anak TK', 'Anak', 75000, 'Minimal 10 potong.', 20, ['#E1E7EC', '#C2683A', '#FCE8CF', polos(ANAK)]]
];
const LAIN = [['Gamis brokat', 'Gamis', 185000, 'draf', ['#EADCD6', '#A25B6A', '#F7DCD2', GAMIS]], ['Kemeja flanel', 'Kemeja', 100000, 'draf', ['#DEE2D8', '#7A2E2E', '#E9C08A', KEMEJA]], ['Rok plisket lama', 'Rok', 70000, 'sampah', ['#E4DED6', '#7F8791', '#EDE4D4', ROK]]];
/* Wajah gambar sederhana, supaya terlihat bedanya ucapan yang berfoto dan yang tidak. */
const wajah = (latar, kain, kulit, hijab) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="192" height="192"><rect width="96" height="96" fill="${latar}"/>${hijab ? `<path d="M48 14c20 0 27 15 27 32 0 14 8 24 12 50H9c4-26 12-36 12-50 0-17 7-32 27-32z" fill="${kain}"/>` : `<path d="M14 96c2-20 14-28 34-28s32 8 34 28z" fill="${kain}"/><path d="M28 44c-3-20 8-29 20-29s23 9 20 29l-4-10q-16 2-24-6-4 7-8 8z" fill="#3A2A22"/>`}<ellipse cx="48" cy="46" rx="16" ry="19" fill="${kulit}"/><path d="M42 54q6 5 12 0" fill="none" stroke="#7A3B2A" stroke-width="2.4" stroke-linecap="round"/><circle cx="42" cy="44" r="1.900" fill="#3A2A22"/><circle cx="54" cy="44" r="1.900" fill="#3A2A22"/></svg>`);
const UCAPAN = [
  ['Bu Rina', 'Jahitannya rapi dan pas di badan. Selesai sebelum hari acara.', 0, ['#E9DCC3', '#22305C', '#EBC3A0', true]], ['Pak Hadi', 'Seragam satu kantor ukurannya cocok semua.', 2, ['#D9DDD0', '#3B5B57', '#D9A47C', false]], ['Mbak Lilis', 'Kebaya wisudanya cantik sekali, banyak yang tanya jahit di mana.', 9],
  ['Bu Yanti', 'Tambalan di celana anak saya hampir tidak kelihatan. Bisa ditunggu juga.', null], ['Bu Sri', 'Baju lebaran sekeluarga enam potong selesai tepat waktu.', 14, ['#EBCFB8', '#9A4316', '#E8BC98', true]], ['Mas Dimas', 'Jaket komunitasnya mantap, jahitannya kuat.', 8],
  ['Bu Ning', 'Dikabari terus lewat WhatsApp, jadi tenang menunggunya.', 1], ['Bu Tutik', 'Rok sekolah anak saya awet, sudah dua tahun belum lepas jahitannya.', 11, ['#DDE3DA', '#8C4A6B', '#DDAA82', true]], ['Pak Joko', 'Ganti resleting jaket cepat dan murah.', null]
];
const JASA = [['Menambal bagian sobek', 10000, false, 'Tergantung panjang sobekan. Bisa ditunggu.'], ['Memotong celana', 15000, true, 'Selesai di hari yang sama.'], ['Mengganti resleting', 20000, false, 'Resleting sudah termasuk.'], ['Memasang kancing', 5000, true, 'Harga untuk 3 kancing.'], ['Mengecilkan baju', 25000, false, 'Bagian badan atau lengan.'], ['Mengganti karet pinggang', 15000, true, ''], ['Merapikan jahitan lepas', 10000, true, 'Per bagian.'], ['Obras pinggir kain', 5000, false, 'Per meter.'], ['Menjahit gorden', null, false, 'Ongkos sesuai ukuran jendela.']];
const PELANGGAN = ['Bu Ani', 'Bu Rina', 'Pak Hadi', 'Mbak Lilis', 'Bu Yanti', 'Bu Sri', 'Bu Ning', 'Pak Joko', 'Bu Tutik', 'Mas Dimas'], KERJA = [['Gamis', 150], ['Kebaya', 200], ['Pelunasan seragam', 550], ['Uang muka baju keluarga', 300], ['Kemeja', 95], ['Rok sekolah', 60], ['Permak celana', 25], ['Ganti resleting', 20], ['Tambal sobek', 10], ['Tunik', 120]], BELANJA = [['Benang dan jarum', 35], ['Kain furing', 90], ['Resleting dan kancing', 45], ['Servis mesin jahit', 120], ['Token listrik', 50], ['Kain katun', 160]];
/* Angka acak yang selalu sama, jadi contohnya tidak berubah-ubah setiap dibuka. */
const acak = benih => () => (benih = (benih * 48271) % 2147483647) / 2147483647;
export function dataContoh() {
  const kini = hariIni(), bulanIni = kini.slice(0, 7), r = acak(20261), foto = {}, daftar = (id, g) => { const a = Array.isArray(g) && g.length === 4 && typeof g[3] === 'function' ? gambar(...g) : wajah(...g); foto[id] = { b: a, k: a, umum: true }; return id; };
  const waktu = n => new Date(Date.now() - n * 864e5).toISOString();
  const model = [...MODEL.map(([nama, kategori, ongkosMulai, catatan, dipesan, ...g], i) => ({ id: `contoh-${i + 1}`, nama, kategori, ongkosMulai, catatan, dipesan, status: 'terbit', berwajah: false, izinWajah: false, foto: g.map((x, n) => daftar(`f-contoh-${i + 1}-${n}`, x)), dibuat: waktu(i * 19 + 3), diubah: waktu(i * 19 + 3) })),
    ...LAIN.map(([nama, kategori, ongkosMulai, status, g], i) => ({ id: `contoh-lain-${i + 1}`, nama, kategori, ongkosMulai, catatan: '', dipesan: 0, status, ...(status === 'sampah' && { dibuang: waktu(21) }), berwajah: false, izinWajah: false, foto: [daftar(`f-contoh-lain-${i + 1}`, g)], dibuat: waktu(i * 38 + 30), diubah: waktu(i * 38 + 30) }))];
  const uang = [];
  for (let b = 0; b < 12; b++) {
    const bulan = geserBulan(bulanIni, -b), akhir = b ? 28 : Number(kini.slice(8)), ramai = 1 + ((b * 5) % 7) / 9;
    const catat = (jenis, [ket, ribu], pelanggan) => { const tgl = `${bulan}-${String(1 + Math.floor(r() * akhir)).padStart(2, '0')}`; uang.push({ id: `u-contoh-${uang.length + 1}`, jenis, jumlah: ribu * 1000, ket: pelanggan ? `${ket} ${pelanggan}` : ket, tanggal: tgl, dihapus: false, dibuat: `${tgl}T0${uang.length % 9}:00:00.000Z`, diubah: `${tgl}T09:00:00.000Z` }); }, pilih = x => x[Math.floor(r() * x.length)];
    const n = Math.max(3, Math.round((b ? 1 : akhir / 28) * 17 * ramai)); for (let i = 0; i < n; i++) catat('masuk', pilih(KERJA), pilih(PELANGGAN)); for (let i = 0; i < Math.ceil(n / 4); i++) catat('keluar', pilih(BELANJA));
  }
  return {
    app: 'jaitke', skema: 1, rev: 0, revKatalog: 0, fotoBuang: [], foto, model, uang,
    profil: { nama: 'Jahit Bu Siti', namaTampilan: 'Jahit Bu Siti', daerah: 'Desa Contoh', wa: '6281200000000', status: 'buka', lamaHari: 7, tentang: 'Menerima jahitan gamis, kebaya, seragam, dan permak. Kain bisa bawa sendiri atau dibelikan.' },
    testimoni: UCAPAN.map(([nama, isi, m, g], i) => ({ id: `ucapan-contoh-${i + 1}`, nama, isi, model: m === null ? null : `contoh-${m + 1}`, foto: g ? daftar(`f-contoh-wajah-${i + 1}`, g) : null, dibuat: waktu(i * 9), diubah: waktu(i * 9) })).reverse(),
    jasa: JASA.map(([nama, ongkos, pas, ket], i) => ({ id: `jasa-contoh-${i + 1}`, nama, ongkos, pas, ket, dibuat: waktu(200), diubah: waktu(200) }))
  };
}
export const CONTOH = susunKatalog(dataContoh());
