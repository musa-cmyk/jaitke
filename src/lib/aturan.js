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
export const dataKosong = () => ({ app: 'jaitke', skema: 1, rev: 0, revKatalog: -1, profil: null, model: [], foto: {}, uang: [], testimoni: [], jasa: [], fotoBuang: [] });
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
  const m = { id: x.id, nama: teks(x.nama, 80), kategori: teks(x.kategori, 30) || 'Lainnya', ongkosMulai: bilangan(x.ongkosMulai), catatan: teks(x.catatan, 600), foto, berwajah: x.berwajah !== false, izinWajah: x.izinWajah === true, status: lama?.status ?? 'draf', dipesan: lama?.dipesan ?? 0, dibuang: lama?.dibuang, dibuat: lama?.dibuat ?? kini, diubah: kini };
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
  if (status !== 'sampah') delete m.dibuang; else if (m.status !== 'sampah') m.dibuang = new Date().toISOString();
  m.status = status; m.diubah = new Date().toISOString();
  return m;
}
/* ---------- Sampah ---------- */
export const HARI_SAMPAH = 30;
export function sisaSampah(m, kini = Date.now()) {
  const dibuang = Date.parse(m.dibuang ?? m.diubah), habis = dibuang + HARI_SAMPAH * 864e5;
  return { dibuang, habis, sisa: Math.max(0, Math.ceil((habis - kini) / 864e5)) };
}
export const kedaluwarsa = d => d.model.filter(m => m.status === 'sampah' && sisaSampah(m).sisa === 0);
/* ---------- Pesanan ---------- */
const MAKS_PESANAN = 99999;
export function aturPesanan(d, id, dipesan) {
  const m = d.model.find(x => x.id === id);
  if (!m) throw new Galat('TIDAK_ADA', 'Model tidak ditemukan.');
  if (!Number.isInteger(dipesan) || dipesan < 0 || dipesan > MAKS_PESANAN) throw new Galat('ISIAN', 'Jumlah pesanan belum benar.');
  m.dipesan = dipesan; return m;
}
/* Tanda "paling banyak" baru dipasang mulai 3 pesanan supaya ada artinya. */
export function palingDipesan(model) { const atas = Math.max(3, ...model.map(m => m.dipesan ?? 0)); return new Set(model.filter(m => m.dipesan === atas).map(m => m.id)); }
/* ---------- Jasa kecil: ongkosnya ditulis sendiri oleh penjahit ---------- */
export const MAKS_JASA = 40;
export function simpanJasa(d, x, dasar) {
  if (!/^[a-z0-9-]{8,40}$/.test(String(x.id))) throw new Galat('ISI_RUSAK', 'Tanda pengenal data tidak sah.');
  const i = d.jasa.findIndex(j => j.id === x.id), lama = d.jasa[i], kini = new Date().toISOString();
  const j = { id: x.id, nama: teks(x.nama, 60), ongkos: bilangan(x.ongkos), pas: x.pas === true, ket: teks(x.ket, 120), dibuat: lama?.dibuat ?? kini, diubah: kini };
  if (j.nama.length < 3) throw new Galat('ISIAN', 'Isi nama jasanya dulu.');
  if (i < 0 && d.jasa.length >= MAKS_JASA) throw new Galat('ISIAN', `Paling banyak ${MAKS_JASA} jasa. Hapus yang tidak dipakai dulu.`);
  if (lama && dasar !== undefined && lama.diubah !== dasar && !['nama', 'ongkos', 'pas', 'ket'].every(k => lama[k] === j[k])) throw new Galat('BENTROK', 'Jasa ini baru saja diubah dari perangkat lain. Buka ulang supaya perubahan itu tidak tertimpa.');
  if (i < 0) d.jasa.push(j); else d.jasa[i] = j;
}
export const hapusJasa = (d, id) => { d.jasa = d.jasa.filter(j => j.id !== id); };
/* Foto yang baru selesai diunggah didaftarkan bersamaan dengan data yang memakainya, jadi cukup satu kali tulis. */
export function daftarkanFoto(d, berkas = {}) {
  const sah = v => /^[\w-]{10,80}$/.test(String(v));
  for (const [id, f] of Object.entries(berkas)) { if (!/^f-[a-f0-9-]{36}$/.test(id) || !sah(f?.b) || !sah(f?.k)) throw new Galat('ISI_RUSAK', 'Tanda pengenal foto tidak sah.'); d.foto[id] ??= { b: f.b, k: f.k, umum: false }; }
}
/* ---------- Ucapan pelanggan: hanya yang sudah diizinkan ---------- */
export const MAKS_UCAPAN = 30;
export function simpanTestimoni(d, x, dasar) {
  if (!/^[a-z0-9-]{8,40}$/.test(String(x.id))) throw new Galat('ISI_RUSAK', 'Tanda pengenal data tidak sah.');
  const i = d.testimoni.findIndex(t => t.id === x.id), lama = d.testimoni[i], kini = new Date().toISOString();
  const t = { id: x.id, nama: teks(x.nama, 40), isi: teks(x.isi, 300), model: d.model.some(m => m.id === x.model) ? x.model : null, foto: x.foto ? String(x.foto) : null, dibuat: lama?.dibuat ?? kini, diubah: kini };
  if (t.isi.length < 3) throw new Galat('ISIAN', 'Isi ucapan pelanggannya dulu.');
  if (t.nama.length < 2) throw new Galat('ISIAN', 'Isi nama yang akan ditampilkan. Nama panggilan sudah cukup.');
  if (x.izin !== true) throw new Galat('IZIN', 'Minta izin pelanggan dulu sebelum menampilkan ucapannya.');
  if (i < 0 && d.testimoni.length >= MAKS_UCAPAN) throw new Galat('ISIAN', `Paling banyak ${MAKS_UCAPAN} ucapan. Hapus yang lama dulu.`);
  if (lama && dasar !== undefined && lama.diubah !== dasar && !['nama', 'isi', 'model', 'foto'].every(k => (lama[k] ?? null) === t[k])) throw new Galat('BENTROK', 'Ucapan ini baru saja diubah dari perangkat lain. Buka ulang supaya perubahan itu tidak tertimpa.');
  if (t.foto && !Object.hasOwn(d.foto, t.foto)) throw new Galat('FOTO', 'Foto pelanggan belum selesai diunggah.');
  if (t.foto && (d.model.some(m => m.foto.includes(t.foto)) || d.testimoni.some(y => y.id !== t.id && y.foto === t.foto))) throw new Galat('FOTO', 'Foto ini sudah dipakai di tempat lain.');
  if (lama?.foto && lama.foto !== t.foto) d.fotoBuang.push(lama.foto);
  if (i < 0) d.testimoni.push(t); else d.testimoni[i] = t;
}
/* Foto orang yang tidak dipakai lagi ikut dibuang, tidak hanya disembunyikan. */
export function hapusTestimoni(d, id) { const t = d.testimoni.find(y => y.id === id); if (t?.foto) d.fotoBuang.push(t.foto); d.testimoni = d.testimoni.filter(y => y.id !== id); }
export const fotoTerbit = d => new Set([...d.model.filter(m => m.status === 'terbit').flatMap(m => m.foto), ...(d.testimoni ?? []).map(t => t.foto)].filter(id => id && d.foto[id]));
// Hanya bidang yang disebut di sini yang pernah menjadi publik.
export function susunKatalog(d) {
  const p = d.profil, tampil = new Set(d.model.filter(m => m.status === 'terbit').map(m => m.id));
  return {
    app: 'jaitke', skema: 1,
    profil: p && { nama: p.nama, namaTampilan: p.namaTampilan, daerah: p.daerah, wa: p.wa, status: p.status, lamaHari: p.lamaHari, tentang: p.tentang },
    model: d.model.filter(m => m.status === 'terbit').sort((a, b) => b.dibuat.localeCompare(a.dibuat)).map(m => ({ id: m.id, nama: m.nama, kategori: m.kategori, ongkosMulai: m.ongkosMulai, catatan: m.catatan, dipesan: m.dipesan ?? 0, foto: m.foto.map(f => ({ b: d.foto[f].b, k: d.foto[f].k })) })),
    testimoni: [...d.testimoni ?? []].reverse().map(t => ({ id: t.id, nama: t.nama, isi: t.isi, model: tampil.has(t.model) ? t.model : null, foto: d.foto[t.foto] ? { b: d.foto[t.foto].b, k: d.foto[t.foto].k } : null })),
    jasa: (d.jasa ?? []).map(j => ({ nama: j.nama, ongkos: j.ongkos, pas: j.pas, ket: j.ket }))
  };
}
// Link katalog bisa diarahkan ke berkas apa pun, jadi isinya diperiksa sebelum tampil.
export function periksaKatalog(j) {
  if (j?.app !== 'jaitke' || !Array.isArray(j.model)) throw new Galat('LINK', 'Link ini bukan katalog Jaitke.');
  const id = v => typeof v === 'string' && /^[\w-]{10,80}$/.test(v), p = j.profil;
  if (p && !/^62\d{8,13}$/.test(p.wa)) throw new Galat('LINK', 'Isi katalog ini rusak. Beri tahu penjahitnya.');
  return {
    profil: p ? { nama: teks(p.nama, 60), namaTampilan: teks(p.namaTampilan, 30), daerah: teks(p.daerah, 60), wa: p.wa, status: p.status === 'penuh' ? 'penuh' : 'buka', lamaHari: Number.isInteger(p.lamaHari) ? p.lamaHari : null, tentang: teks(p.tentang, 400) } : null,
    model: j.model.filter(m => id(m?.id) && Array.isArray(m.foto)).map(m => ({ id: m.id, nama: teks(m.nama, 80), kategori: teks(m.kategori, 30) || 'Lainnya', ongkosMulai: Number.isInteger(m.ongkosMulai) && m.ongkosMulai > 0 ? m.ongkosMulai : null, catatan: teks(m.catatan, 600), dipesan: Number.isInteger(m.dipesan) && m.dipesan > 0 && m.dipesan <= MAKS_PESANAN ? m.dipesan : 0, foto: m.foto.filter(f => id(f?.b) && id(f?.k)).slice(0, MAKS_FOTO).map(f => ({ b: f.b, k: f.k })) })).filter(m => m.foto.length),
    testimoni: (Array.isArray(j.testimoni) ? j.testimoni : []).slice(0, MAKS_UCAPAN).map(t => ({ nama: teks(t?.nama, 40), isi: teks(t?.isi, 300), model: id(t?.model) ? t.model : null, foto: id(t?.foto?.b) && id(t.foto.k) ? { b: t.foto.b, k: t.foto.k } : null })).filter(t => t.nama && t.isi),
    jasa: (Array.isArray(j.jasa) ? j.jasa : []).slice(0, MAKS_JASA).map(x => ({ nama: teks(x?.nama, 60), ongkos: Number.isInteger(x?.ongkos) && x.ongkos > 0 ? x.ongkos : null, pas: x?.pas === true, ket: teks(x?.ket, 120) })).filter(x => x.nama)
  };
}
// Salinan yang mudah dibaca di Google Sheet. Teks yang mirip rumus diberi tanda petik supaya tetap teks.
function buatCsv(baris) {
  const sel = v => { let s = String(v ?? '').replace(/\s*\n\s*/g, ' '); if (typeof v === 'string' && /^[=+\-@']/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  return baris.map(b => b.map(sel).join(',')).join('\r\n');
}
export function susunCsv(d) {
  const status = { draf: 'Draf', terbit: 'Tampil di katalog', sampah: 'Sampah' };
  return buatCsv([['Nama model', 'Kategori', 'Ongkos mulai', 'Status', 'Keterangan', 'Dibuat', 'Diubah', 'Dipesan'], ...d.model.map(m => [m.nama, m.kategori, m.ongkosMulai ?? '', status[m.status], m.catatan, m.dibuat.slice(0, 10), m.diubah.slice(0, 10), m.dipesan ?? 0])]);
}

/* ---------- Catatan uang: tidak pernah masuk ke katalog ---------- */
export const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const tanggalSah = t => /^20\d\d-\d\d-\d\d$/.test(t) && new Date(t + 'T00:00:00Z').toISOString().slice(0, 10) === t;
export function catatUang(d, x, dasar) {
  if (!/^[a-z0-9-]{8,40}$/.test(String(x.id))) throw new Galat('ISI_RUSAK', 'Tanda pengenal data tidak sah.');
  const i = d.uang.findIndex(u => u.id === x.id), lama = d.uang[i], kini = new Date().toISOString(), jumlah = bilangan(x.jumlah);
  if (!jumlah) throw new Galat('ISIAN', 'Isi jumlah uangnya dulu.');
  let sah = false; try { sah = tanggalSah(String(x.tanggal)); } catch { /* tanggal seperti 31 Februari */ }
  if (!sah) throw new Galat('ISIAN', 'Tanggal belum benar.');
  if (x.tanggal > hariIni()) throw new Galat('ISIAN', 'Tanggalnya belum lewat. Catat uang yang sudah diterima atau dikeluarkan.');
  const u = { id: x.id, jenis: x.jenis === 'keluar' ? 'keluar' : 'masuk', jumlah, ket: teks(x.ket, 100), tanggal: x.tanggal, dihapus: x.dihapus === true, dibuat: lama?.dibuat ?? kini, diubah: kini };
  if (lama && dasar !== undefined && lama.diubah !== dasar && !['jenis', 'jumlah', 'ket', 'tanggal', 'dihapus'].every(k => lama[k] === u[k])) throw new Galat('BENTROK', 'Catatan ini baru saja diubah dari perangkat lain. Buka ulang catatannya supaya perubahan itu tidak tertimpa.');
  if (i < 0) d.uang.push(u); else d.uang[i] = u;
  return u;
}
export function ringkasUang(uang, bulan) {
  const isi = uang.filter(u => !u.dihapus && u.tanggal.startsWith(bulan)), jumlah = j => isi.filter(u => u.jenis === j).reduce((n, u) => n + u.jumlah, 0), masuk = jumlah('masuk'), keluar = jumlah('keluar');
  return { masuk, keluar, bersih: masuk - keluar, isi: isi.sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.dibuat.localeCompare(a.dibuat)) };
}
export function geserBulan(bulan, n) { const [t, b] = bulan.split('-').map(Number), x = t * 12 + b - 1 + n; return `${Math.floor(x / 12)}-${String(x % 12 + 1).padStart(2, '0')}`; }
export const jumlahBersih = isi => isi.reduce((n, u) => n + (u.jenis === 'masuk' ? u.jumlah : -u.jumlah), 0);
/* Tanpa kata pencarian hanya satu bulan; dengan pencarian, semua bulan. Terbaru di atas. */
export function cariUang(uang, { cari = '', jenis = '', bulan }) {
  const kata = cari.toLowerCase().split(/\s+/).filter(Boolean);
  return uang.filter(u => !u.dihapus && (!jenis || u.jenis === jenis) && (kata.length ? kata.every(k => { const angka = k.replace(/^rp|[.]/g, ''); return u.ket.toLowerCase().includes(k) || (/^\d{3,}$/.test(angka) && String(u.jumlah) === angka); }) : u.tanggal.startsWith(bulan)))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.dibuat.localeCompare(a.dibuat));
}
export function kelompokHari(isi) {
  const m = new Map(); for (const u of isi) m.has(u.tanggal) ? m.get(u.tanggal).push(u) : m.set(u.tanggal, [u]);
  return [...m].map(([tanggal, x]) => ({ tanggal, isi: x, bersih: jumlahBersih(x) }));
}
/* Jumlah uang dalam rentang tanggal (kedua ujungnya ikut), lengkap dengan rincian per bulan. */
export function rekapUang(uang, dari, sampai) {
  const isi = uang.filter(u => !u.dihapus && u.tanggal >= dari && u.tanggal <= sampai), bulan = [];
  const hitung = x => { const n = j => x.filter(u => u.jenis === j).reduce((a, u) => a + u.jumlah, 0), masuk = n('masuk'), keluar = n('keluar'); return { masuk, keluar, bersih: masuk - keluar }; };
  for (let b = dari.slice(0, 7); b <= sampai.slice(0, 7); b = geserBulan(b, 1)) { const x = isi.filter(u => u.tanggal.startsWith(b)); bulan.push({ b, ...hitung(x), ada: x.length > 0 }); }
  return { ...hitung(isi), bulan };
}
/* Bulan yang masih berjalan dibandingkan sampai tanggal yang sama supaya adil. */
export function bandingBulan(uang, bulan, kini = hariIni()) {
  const berjalan = bulan === kini.slice(0, 7), lalu = geserBulan(bulan, -1), batas = berjalan ? kini.slice(8) : '31';
  return { berjalan, lalu, ada: ringkasUang(uang, lalu).isi.length > 0, selisih: ringkasUang(uang, bulan).bersih - ringkasUang(uang.filter(u => u.tanggal.slice(8) <= batas), lalu).bersih };
}
export const susunCsvUang = d => buatCsv([['Tanggal', 'Keterangan', 'Uang masuk', 'Uang keluar'], ...d.uang.filter(u => !u.dihapus).sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.dibuat.localeCompare(b.dibuat)).map(u => [u.tanggal, u.ket, u.jenis === 'masuk' ? u.jumlah : '', u.jenis === 'keluar' ? u.jumlah : ''])]);
