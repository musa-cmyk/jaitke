// Aturan data yang tidak bergantung pada tempat penyimpanan.
import { rapikanWa } from './toko.js';
export class Galat extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
export const MAKS_FOTO = 5;
export const teks = (v, maks) => String(v ?? '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, maks);
export function bilangan(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0 || n > 1e9) throw new Galat('ISIAN', 'Angka harus bulat dan lebih dari 0.');
  return n;
}
export const dataKosong = () => ({ app: 'jaitke', skema: 1, rev: 0, revKatalog: -1, profil: null, model: [], foto: {} });
export function rapikanProfil(x = {}) {
  const lama = bilangan(x.lamaHari), wa = rapikanWa(x.wa);
  const p = { nama: teks(x.nama, 60), namaTampilan: teks(x.namaTampilan, 30), daerah: teks(x.daerah, 60), wa, status: x.status === 'penuh' ? 'penuh' : 'buka', lamaHari: lama && lama <= 365 ? lama : null, tentang: teks(x.tentang, 400) };
  if (p.nama.length < 2) throw new Galat('ISIAN', 'Nama usaha wajib diisi.');
  if (p.namaTampilan.length === 1) throw new Galat('ISIAN', 'Nama aplikasi minimal 2 huruf, atau kosongkan.');
  if (!wa) throw new Galat('ISIAN', 'Nomor WhatsApp belum benar.');
  return p;
}
export function cekTerbit(d, m) {
  if (!m.foto.length) throw new Galat('ISIAN', 'Tambahkan minimal satu foto sebelum menerbitkan.');
  if (m.berwajah && !m.izinWajah) throw new Galat('IZIN_WAJAH', 'Pastikan orang di foto sudah mengizinkan.');
  if (!d.profil) throw new Galat('PROFIL', 'Isi profil usaha dulu supaya pelanggan bisa menghubungi Anda.');
}
export function simpanModel(d, x, dasar) {
  if (!/^[a-z0-9-]{8,40}$/.test(String(x.id))) throw new Galat('ISI_RUSAK', 'Tanda pengenal data tidak sah.');
  const i = d.model.findIndex(m => m.id === x.id), lama = d.model[i], kini = new Date().toISOString(), foto = [...new Set((x.foto ?? []).map(String))];
  const sama = (a, b) => ['nama', 'kategori', 'ongkosMulai', 'catatan', 'foto', 'berwajah', 'izinWajah'].every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]));
  if (foto.length > MAKS_FOTO) throw new Galat('ISIAN', `Paling banyak ${MAKS_FOTO} foto.`);
  if (foto.some(f => !Object.hasOwn(d.foto, f))) throw new Galat('FOTO', 'Ada foto yang belum selesai diunggah.');
  if (d.model.some(m => m.id !== x.id && m.foto.some(f => foto.includes(f)))) throw new Galat('FOTO', 'Foto sudah dipakai model lain.');
  const m = { id: x.id, nama: teks(x.nama, 80), kategori: teks(x.kategori, 30) || 'Lainnya', ongkosMulai: bilangan(x.ongkosMulai), catatan: teks(x.catatan, 600), foto, berwajah: x.berwajah !== false, izinWajah: x.izinWajah === true, status: lama?.status ?? 'draf', dibuat: lama?.dibuat ?? kini, diubah: kini };
  // Kiriman ulang dengan isi yang sama bukan bentrokan.
  if (lama && dasar !== undefined && lama.diubah !== dasar && !sama(lama, m)) throw new Galat('BENTROK', 'Model ini baru saja diubah dari perangkat lain. Buka ulang modelnya supaya perubahan itu tidak tertimpa.');
  if (m.nama.length < 2) throw new Galat('ISIAN', 'Nama model wajib diisi.');
  if (m.status === 'terbit') cekTerbit(d, m);
  if (i < 0) d.model.push(m); else d.model[i] = m;
  return m;
}
export function ubahStatus(d, id, status) {
  const m = d.model.find(x => x.id === id);
  if (!m) throw new Galat('TIDAK_ADA', 'Model tidak ditemukan.');
  if (status === 'terbit') { if (m.status === 'sampah') throw new Galat('ISIAN', 'Pulihkan model ini dulu.'); cekTerbit(d, m); }
  m.status = status; m.diubah = new Date().toISOString();
  return m;
}
export const fotoTerbit = d => new Set(d.model.filter(m => m.status === 'terbit').flatMap(m => m.foto));
// Hanya bidang yang disebut di sini yang pernah menjadi publik.
export function susunKatalog(d) {
  const p = d.profil;
  return {
    app: 'jaitke', skema: 1,
    profil: p && { nama: p.nama, namaTampilan: p.namaTampilan, daerah: p.daerah, wa: p.wa, status: p.status, lamaHari: p.lamaHari, tentang: p.tentang },
    model: d.model.filter(m => m.status === 'terbit').sort((a, b) => b.dibuat.localeCompare(a.dibuat)).map(m => ({ id: m.id, nama: m.nama, kategori: m.kategori, ongkosMulai: m.ongkosMulai, catatan: m.catatan, foto: m.foto.map(f => ({ b: d.foto[f].b, k: d.foto[f].k })) }))
  };
}
// Link katalog bisa diarahkan ke berkas apa pun, jadi isinya diperiksa sebelum tampil.
export function periksaKatalog(j) {
  if (j?.app !== 'jaitke' || !Array.isArray(j.model)) throw new Galat('LINK', 'Link ini bukan katalog Jaitke.');
  const id = v => typeof v === 'string' && /^[\w-]{10,80}$/.test(v), p = j.profil;
  if (p && !/^62\d{8,13}$/.test(p.wa)) throw new Galat('LINK', 'Isi katalog ini rusak. Beri tahu penjahitnya.');
  return {
    profil: p ? { nama: teks(p.nama, 60), namaTampilan: teks(p.namaTampilan, 30), daerah: teks(p.daerah, 60), wa: p.wa, status: p.status === 'penuh' ? 'penuh' : 'buka', lamaHari: Number.isInteger(p.lamaHari) ? p.lamaHari : null, tentang: teks(p.tentang, 400) } : null,
    model: j.model.filter(m => id(m?.id) && Array.isArray(m.foto)).map(m => ({ id: m.id, nama: teks(m.nama, 80), kategori: teks(m.kategori, 30) || 'Lainnya', ongkosMulai: Number.isInteger(m.ongkosMulai) && m.ongkosMulai > 0 ? m.ongkosMulai : null, catatan: teks(m.catatan, 600), foto: m.foto.filter(f => id(f?.b) && id(f?.k)).slice(0, MAKS_FOTO).map(f => ({ b: f.b, k: f.k })) })).filter(m => m.foto.length)
  };
}
// Salinan yang mudah dibaca di Google Sheet. Teks yang mirip rumus diberi tanda petik supaya tetap teks.
export function susunCsv(d) {
  const sel = v => { let s = String(v ?? '').replace(/\s*\n\s*/g, ' '); if (typeof v === 'string' && /^[=+\-@']/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const status = { draf: 'Draf', terbit: 'Tampil di katalog', sampah: 'Sampah' };
  return [['Nama model', 'Kategori', 'Ongkos mulai', 'Status', 'Keterangan', 'Dibuat', 'Diubah'], ...d.model.map(m => [m.nama, m.kategori, m.ongkosMulai ?? '', status[m.status], m.catatan, m.dibuat.slice(0, 10), m.diubah.slice(0, 10)])].map(b => b.map(sel).join(',')).join('\r\n');
}
