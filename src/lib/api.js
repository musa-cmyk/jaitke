import { alamatSkrip } from './toko.js';
export class Galat extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
async function kirim(alamat, opsi, batas) {
  let r, j;
  try { r = await fetch(alamat, { ...opsi, signal: AbortSignal.timeout(batas) }); }
  catch { throw new Galat('SAMBUNGAN', 'Tidak bisa terhubung. Periksa internet Anda, lalu coba lagi.'); }
  try { j = await r.json(); } catch { throw new Galat('ALAMAT', 'Alamat skrip belum benar atau belum diterbitkan.'); }
  if (!j?.ok) throw new Galat(j?.galat?.kode ?? 'GANGGUAN', j?.galat?.pesan ?? 'Terjadi gangguan. Coba lagi.');
  return j.data;
}
// Kiriman berupa teks biasa supaya diterima Apps Script tanpa pemeriksaan awal peramban.
export const panggil = (kode, aksi, data = {}, sesi, batas = aksi === 'foto.unggah' ? 60000 : 20000) => kirim(alamatSkrip(kode), { method: 'POST', body: JSON.stringify({ aksi, data, sesi }) }, batas);
export async function ambil(kode, param) {
  const alamat = `${alamatSkrip(kode)}?${new URLSearchParams(param)}`;
  try { return await kirim(alamat, {}, 20000); } catch (g) { if (g.kode !== 'SAMBUNGAN') throw g; return kirim(alamat, {}, 20000); }
}
