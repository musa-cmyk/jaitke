import { ALAMAT, NAMA_ASLI } from '../konfigurasi.js';
const KODE = /^AKfycb[\w-]{20,120}$/;
export function bacaKodeToko(teks) {
  const t = String(teks ?? '').trim();
  if (KODE.test(t)) return t;
  const m = t.match(/^https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/([\w-]+)\/exec\/?(?:[?#].*)?$/);
  return m && KODE.test(m[1]) ? m[1] : null;
}
export const alamatSkrip = kode => `https://script.google.com/macros/s/${kode}/exec`;
export const linkKatalog = (kode, idModel) => `${ALAMAT}katalog/?t=${kode}${idModel ? `#m=${idModel}` : ''}`;
export function rapikanWa(teks) {
  let a = String(teks ?? '').replace(/\D/g, '');
  if (a.startsWith('0')) a = '62' + a.slice(1);
  else if (a.startsWith('8')) a = '62' + a;
  if (a.startsWith('620')) a = '62' + a.slice(3);
  return /^62\d{8,13}$/.test(a) ? a : null;
}
export function linkWa(wa, namaModel, link) {
  const isi = namaModel ? `Halo, saya melihat model "${namaModel}" di katalog. Apakah bisa dipesan?${link ? `\n${link}` : ''}` : 'Halo, saya melihat katalog jahitan Anda dan ingin bertanya.';
  return `https://wa.me/${wa}?text=${encodeURIComponent(isi)}`;
}
export const namaTampil = profil => profil?.namaTampilan?.trim() || NAMA_ASLI;
export const rupiah = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const ongkos = n => n ? `Mulai ${rupiah(n)}` : 'Tanya harga';
