import { ALAMAT, NAMA_ASLI } from '../konfigurasi.js';
export const idKatalog = t => /^[\w-]{20,80}$/.test(t ?? '') ? t : null;
export const linkKatalog = (id, idModel) => `${ALAMAT}katalog/?t=${id}${idModel ? `#m=${idModel}` : ''}`;
export function rapikanWa(teks) {
  let a = String(teks ?? '').replace(/\D/g, '');
  if (a.startsWith('0')) a = '62' + a.slice(1);
  else if (a.startsWith('8')) a = '62' + a;
  if (a.startsWith('620')) a = '62' + a.slice(3);
  return /^62\d{8,13}$/.test(a) ? a : null;
}
export function linkWa(wa, namaModel, link) {
  const isi = namaModel ? `Halo, saya melihat model "${namaModel}" di katalog. Apakah bisa dipesan?${link ? `\n${link}` : ''}` : 'Halo, saya melihat katalog jahitan Anda dan ingin bertanya.';
  return linkPesan(wa, isi);
}
export const namaTampil = profil => profil?.namaTampilan?.trim() || NAMA_ASLI;
export const rupiah = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
/* Tanda petik dari hasil salinan dibuang dulu supaya tidak dobel. */
export function kutip(t) { const s = String(t).trim(), dalam = s.replace(/^["“”„]+|["“”]+$/g, ''); return /^["“”„]/.test(s) && /["“”]$/.test(s) && !/["“”„]/.test(dalam) ? dalam.trim() : s; }
export const ongkosJasa = j => !j.ongkos ? 'Tanya harga' : j.pas ? rupiah(j.ongkos) : `Mulai ${rupiah(j.ongkos)}`;
export const linkPesan = (wa, isi) => `https://wa.me/${wa}?text=${encodeURIComponent(isi)}`;
export const ongkos = n => n ? `Mulai ${rupiah(n)}` : 'Tanya harga';
