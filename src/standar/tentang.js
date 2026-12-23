import { NAMA_ASLI, VERSI_APP, ATRIBUSI, REPO } from '../konfigurasi.js';
import { h } from '../lib/dom.js';
import { ambilInfo, linkDukungan } from './lonceng.js';
const luar = (href, teks) => h('a', { href, target: '_blank', rel: 'noopener' }, teks);
export function tentang(versiSkrip) {
  return h('section', { class: 'kartu tentang' }, h('img', { src: import.meta.env.BASE_URL + 'jaitke-logo.svg', alt: NAMA_ASLI, class: 'logo' }),
    h('p', {}, `${NAMA_ASLI} dari bahasa Jawa, artinya "minta dijahitkan".`),
    h('p', {}, `Versi ${VERSI_APP}${versiSkrip ? ` · skrip ${versiSkrip}` : ''}`, h('br'), h('strong', {}, ATRIBUSI)),
    h('p', { class: 'deret' }, luar(REPO, 'Kode sumber'), luar(`${REPO}/blob/main/LICENSE`, 'Lisensi GPL-3.0'), luar(`${REPO}/blob/main/NOTICE`, 'Ketentuan atribusi')));
}
export function dukungan() {
  const pesan = h('p', {}, 'Aplikasi ini gratis, tanpa iklan, dan open source. Kalau terbantu, traktir kopi pengembangnya.'), link = luar(linkDukungan(null), 'Dukung lewat Saweria');
  link.className = 'tombol tipis';
  ambilInfo().then(i => { if (i?.donation?.message) pesan.textContent = i.donation.message; link.href = linkDukungan(i); });
  return h('section', { class: 'kartu dukungan' }, h('div', {}, h('h2', {}, 'Dukung pengembang'), pesan, link), h('img', { src: import.meta.env.BASE_URL + 'qr-dukung.svg', alt: 'QR menuju halaman Saweria pengembang', class: 'qr' }));
}
