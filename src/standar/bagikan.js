// Bagikan alamat aplikasi. Yang dikirim hanya alamat tetap, tanpa akun atau data pengguna.
import { ALAMAT, NAMA_ASLI } from '../konfigurasi.js';
import { h, ikon, dialog, salin } from '../lib/dom.js';
export const ajakan = { title: NAMA_ASLI, text: `${NAMA_ASLI}, aplikasi gratis untuk penjahit: pajang karya jahitan dan catat uangnya. Cukup masuk dengan akun Google.`, url: ALAMAT };
async function kirim() {
  try { if (navigator.share) return await navigator.share(ajakan); } catch (e) { if (e.name === 'AbortError') return; }
  salin(`${ajakan.text}\n${ajakan.url}`);
}
export const tombolBagikan = () => h('button', { class: 'lonceng', type: 'button', 'aria-label': 'Bagikan aplikasi', onclick: () => dialog(`Bagikan ${NAMA_ASLI}`,
  h('p', {}, 'Ajak teman sesama penjahit. Mereka langsung bisa memakainya, tanpa mengunduh apa pun.'),
  h('button', { class: 'tombol penuh', type: 'button', onclick: kirim }, 'Kirim link'), h('button', { class: 'tombol tipis penuh', type: 'button', onclick: () => salin(ALAMAT) }, 'Salin link'),
  h('div', { class: 'pindai' }, h('img', { src: import.meta.env.BASE_URL + 'qr-jaitke.svg', alt: `QR menuju ${NAMA_ASLI}` }), h('p', {}, 'Teman ada di dekat Anda? Minta ia memindai QR ini dengan kamera HP.')),
  h('p', { class: 'halus' }, 'Akun, karya, dan catatan uang Anda tidak ikut terkirim. Untuk membagikan katalog, pakai tombol Bagikan di menu Model.')) }, ikon('M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5V20h14v-7.5'));
