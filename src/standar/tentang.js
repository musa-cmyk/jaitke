import { NAMA_ASLI, VERSI_APP, ATRIBUSI, REPO } from '../konfigurasi.js';
import { h, dialog, simpanan } from '../lib/dom.js';
import { tanda } from '../lib/tanda.js';
import { ambilInfo, linkDukungan } from './lonceng.js';
const luar = (href, teks) => h('a', { href, target: '_blank', rel: 'noopener' }, teks);
export function tentang() {
  return h('section', { class: 'kartu tentang' }, h('img', { src: import.meta.env.BASE_URL + 'jaitke-logo.svg', alt: NAMA_ASLI, class: 'logo' }),
    h('p', {}, `${NAMA_ASLI} dari bahasa Jawa, artinya "minta dijahitkan".`),
    h('p', {}, `Versi ${VERSI_APP}`, h('br'), h('strong', {}, ATRIBUSI)),
    h('p', { class: 'deret' }, luar(REPO, 'Kode sumber'), luar(`${REPO}/blob/main/LICENSE`, 'Lisensi GPL-3.0'), luar(`${REPO}/blob/main/NOTICE`, 'Ketentuan atribusi')));
}
export function dukungan() {
  const pesan = h('p', {}, 'Aplikasi ini gratis, tanpa iklan, dan open source. Kalau terbantu, traktir kopi pengembangnya.'), link = luar(linkDukungan(null), 'Dukung lewat Saweria');
  link.className = 'tombol tipis'; link.prepend(tanda('kopi'));
  ambilInfo().then(i => { if (i?.donation?.message) pesan.textContent = i.donation.message; link.href = linkDukungan(i); });
  return h('section', { class: 'kartu dukungan' }, h('div', {}, h('h2', {}, 'Dukung pengembang'), pesan, link), h('img', { src: import.meta.env.BASE_URL + 'qr-dukung.svg', alt: 'QR menuju halaman Saweria pengembang', class: 'qr' }));
}
/* Ajakan lembut setelah 20 uang masuk tercatat. "Nanti saja" ditanyakan lagi setelah 30 hari. */
export const perluAjak = (kali, status, kini) => kali >= 20 && status !== 'selesai' && !(typeof status === 'number' && kini - status < 30 * 864e5);
export async function ajakDukung(kali) {
  if (!perluAjak(kali, simpanan.ambil('ajakan'), Date.now())) return;
  simpanan.simpan('ajakan', Date.now());
  const info = await ambilInfo(), selesai = () => { simpanan.simpan('ajakan', 'selesai'); d.close(); };
  const d = dialog('Terbantu dengan Jaitke?', h('p', {}, info?.donation?.message ?? 'Aplikasi ini gratis, tanpa iklan, dan open source. Kalau terbantu, traktir kopi pengembangnya.'),
    h('a', { class: 'tombol penuh', href: linkDukungan(info), target: '_blank', rel: 'noopener', onclick: selesai }, tanda('kopi'), 'Dukung lewat Saweria'), h('div', { class: 'deret' }, h('button', { class: 'teks-tombol', type: 'button', onclick: () => d.close() }, 'Nanti saja'), h('button', { class: 'teks-tombol', type: 'button', onclick: selesai }, 'Jangan tampilkan lagi')));
}
