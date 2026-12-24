// Catatan uang yang belum sampai ke Google. Disimpan di HP per akun, jadi tidak hilang saat aplikasi ditutup dan tidak terkirim ke akun lain.
import { Galat, catatUang } from './aturan.js';
const kunci = akun => 'jaitke:tunda:' + akun;
export function bacaTunda(akun) { try { return JSON.parse(localStorage.getItem(kunci(akun))) ?? []; } catch { return []; } }
function tulis(akun, daftar) {
  try { daftar.length ? localStorage.setItem(kunci(akun), JSON.stringify(daftar)) : localStorage.removeItem(kunci(akun)); }
  catch { throw new Galat('HP_PENUH', 'Catatan belum tersimpan karena penyimpanan browser di HP ini penuh atau dimatikan.'); }
}
const ganti = (akun, id, kerja) => tulis(akun, bacaTunda(akun).flatMap(t => t.uang.id === id ? kerja(t) ?? [] : t));
/* Isian diperiksa dulu di HP. Bila catatan yang sama diubah berkali-kali, yang diingat tetap versi Google sebelum perubahan pertama. */
export function tundaUang(akun, uang, x, dasar) {
  const u = catatUang({ uang: [...uang] }, x), daftar = bacaTunda(akun), i = daftar.findIndex(t => t.uang.id === u.id);
  if (i < 0) daftar.push({ uang: u, dasar }); else daftar[i] = { uang: u, dasar: daftar[i].dasar };
  tulis(akun, daftar); return u;
}
/* Bila catatan diubah lagi selama pengiriman, perubahan terakhir tetap menunggu giliran. */
export const selesaiTunda = (akun, kiriman, jadi) => ganti(akun, jadi.id, t => t.uang.diubah === kiriman.uang.diubah ? null : { ...t, dasar: jadi.diubah });
export const tandaiMasalah = (akun, id, masalah) => ganti(akun, id, t => ({ ...t, masalah }));
export const pakaiPunyaHp = (akun, id) => ganti(akun, id, t => ({ uang: t.uang, dasar: t.masalah?.kini?.diubah }));
export const lepasTunda = (akun, id) => ganti(akun, id, () => null);
export const kosongkanTunda = akun => tulis(akun, []);
/* Data dari Google ditumpuk dengan catatan yang masih menunggu. */
export function tumpuk(uang, daftar) { const m = new Map(uang.map(u => [u.id, u])); for (const t of daftar) m.set(t.uang.id, t.uang); return [...m.values()]; }
