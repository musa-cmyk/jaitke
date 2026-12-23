import test from 'node:test';
import assert from 'node:assert/strict';
import { buatGoogle } from './google-tiruan.mjs';
const H = 'a'.repeat(64), H2 = 'b'.repeat(64), JPG = '/9j/AAAA';
const PROFIL = { nama: 'Jahit Contoh', wa: '6281234567890', daerah: 'Desa Contoh' };
const kodeGalat = r => r.galat?.kode;
function siap() {
  const g = buatGoogle(); g.skrip.siapkan();
  const kode = g.skrip.buatKodePemasangan(), r = g.post('pasang', { kodePasang: kode, hasil: H });
  assert.equal(r.ok, true); g.sesi = r.data.sesi; g.kode = kode;
  g.p = (a, d) => g.post(a, d, g.sesi);
  assert.equal(g.p('profil.simpan', { profil: PROFIL }).ok, true);
  return g;
}
function denganModel(g, id = 'model-0001', ubah = {}) {
  const f = 'foto-' + id; g.p('foto.unggah', { id: f, besar: JPG, kecil: JPG });
  return g.p('model.simpan', { model: { id, nama: 'Gamis', foto: [f], berwajah: false, ...ubah } });
}
test('sebelum disiapkan, semua ditolak dengan pesan jelas', () => { const g = buatGoogle(); assert.equal(kodeGalat(g.get({ aksi: 'katalog' })), 'BELUM_SIAP'); assert.equal(kodeGalat(g.post('masuk', { hasil: H })), 'BELUM_SIAP'); });
test('semua aksi penjahit tanpa sesi ditolak', () => {
  const g = siap(); const aksi = Object.keys(g.skrip.AKSI); assert.ok(aksi.length >= 11);
  for (const a of aksi) { assert.equal(kodeGalat(g.post(a, {})), 'HARUS_MASUK', a); assert.equal(kodeGalat(g.post(a, {}, 'palsu')), 'HARUS_MASUK', a); }
  assert.equal(kodeGalat(g.post('constructor', {}, g.sesi)), 'AKSI_TIDAK_DIKENAL');
});
test('kode pemasangan: salah, terpakai, dan kedaluwarsa ditolak', () => {
  const g = siap(); assert.equal(kodeGalat(g.post('pasang', { kodePasang: g.kode, hasil: H2 })), 'KODE_TIDAK_SAH');
  const k = g.skrip.buatKodePemasangan(); assert.equal(kodeGalat(g.post('pasang', { kodePasang: 'SALAH', hasil: H2 })), 'KODE_TIDAK_SAH');
  g.waktu += 31 * 60000; assert.equal(kodeGalat(g.post('pasang', { kodePasang: k, hasil: H2 })), 'KODE_TIDAK_SAH');
});
test('ganti kata sandi mengakhiri sesi lama', () => {
  const g = siap(), k = g.skrip.buatKodePemasangan(); assert.equal(g.post('pasang', { kodePasang: k.toLowerCase(), hasil: H2 }).ok, true);
  assert.equal(kodeGalat(g.p('model.daftar', {})), 'HARUS_MASUK'); assert.equal(kodeGalat(g.post('masuk', { hasil: H })), 'SANDI_SALAH'); assert.equal(g.post('masuk', { hasil: H2 }).ok, true);
});
test('lima kali salah harus menunggu; sesi lama tetap jalan', () => {
  const g = siap(); for (let i = 0; i < 5; i++) assert.equal(kodeGalat(g.post('masuk', { hasil: H2 })), 'SANDI_SALAH');
  assert.equal(kodeGalat(g.post('masuk', { hasil: H })), 'TUNGGU'); assert.equal(g.p('model.daftar', {}).ok, true);
  g.waktu += 16 * 60000; assert.equal(kodeGalat(g.post('masuk', { hasil: H2 })), 'SANDI_SALAH'); assert.equal(g.post('masuk', { hasil: H }).ok, true);
});
test('sesi habis setelah 30 hari dan bisa keluar', () => {
  const g = siap(), s2 = g.post('masuk', { hasil: H }).data.sesi; assert.equal(g.p('keluar', {}).ok, true); assert.equal(kodeGalat(g.p('model.daftar', {})), 'HARUS_MASUK');
  assert.equal(g.post('model.daftar', {}, s2).ok, true); g.waktu += 31 * 864e5; assert.equal(kodeGalat(g.post('model.daftar', {}, s2)), 'HARUS_MASUK');
});
test('kata sandi, kode, dan sesi tidak tersimpan apa adanya', () => { const g = siap(), isi = JSON.stringify(g.props); for (const r of [H, g.kode, g.sesi]) assert.ok(!isi.includes(r)); });
test('kiriman ganda tidak menambah model atau foto', () => {
  const g = siap(); denganModel(g); denganModel(g); g.p('model.terbit', { id: 'model-0001' }); g.p('model.terbit', { id: 'model-0001' });
  assert.equal(g.lembar.model.length, 2); assert.equal(g.lembar.foto.length, 2); assert.equal(Object.keys(g.berkas).length, 2); assert.equal(g.get({ aksi: 'katalog' }).data.model.length, 1);
});
test('rumus disimpan sebagai teks', () => {
  const g = siap(), nama = '=HYPERLINK("http://x","klik")'; assert.equal(denganModel(g, 'model-0001', { nama, kategori: '=1+1' }).ok, true);
  assert.deepEqual(g.rumus, []); assert.equal(g.p('model.daftar', {}).data.model[0].nama, nama);
});
test('draf dan sampah tidak ada di katalog; fotonya di folder pribadi', () => {
  const g = siap(); denganModel(g); const umum = () => Object.values(g.berkas).filter(b => g.folder[b.folder].umum).length, isi = () => g.get({ aksi: 'katalog' }).data.model.length;
  const id = Object.keys(g.berkas)[0];
  assert.deepEqual([isi(), umum()], [0, 0]); assert.equal(kodeGalat(g.get({ aksi: 'foto', id })), 'TIDAK_ADA');
  g.p('model.terbit', { id: 'model-0001' }); assert.deepEqual([isi(), umum()], [1, 2]); assert.equal(g.get({ aksi: 'foto', id }).ok, true);
  g.p('model.tarik', { id: 'model-0001' }); assert.deepEqual([isi(), umum()], [0, 0]);
  g.p('model.terbit', { id: 'model-0001' }); g.p('model.hapus', { id: 'model-0001' }); assert.deepEqual([isi(), umum()], [0, 0]); assert.equal(kodeGalat(g.get({ aksi: 'foto', id })), 'TIDAK_ADA');
  assert.equal(kodeGalat(g.p('model.terbit', { id: 'model-0001' })), 'ISIAN'); g.p('model.pulihkan', { id: 'model-0001' }); assert.equal(g.p('model.terbit', { id: 'model-0001' }).ok, true);
});
test('foto yang dilepas dari model terbit kembali pribadi', () => {
  const g = siap(); denganModel(g); g.p('model.terbit', { id: 'model-0001' }); g.p('foto.unggah', { id: 'foto-pengganti', besar: JPG, kecil: JPG });
  g.p('model.simpan', { model: { id: 'model-0001', nama: 'Gamis', foto: ['foto-pengganti'], berwajah: false } });
  assert.deepEqual(Object.values(g.berkas).map(b => !!g.folder[b.folder].umum), [false, false, true, true]);
});
test('katalog hanya memuat bidang yang diizinkan', () => {
  const g = siap(); denganModel(g, 'model-0001', { rahasia: 'x' }); g.p('model.terbit', { id: 'model-0001' }); const k = g.get({ aksi: 'katalog' }).data;
  assert.deepEqual(Object.keys(k).sort(), ['model', 'profil', 'versi']); assert.deepEqual(Object.keys(k.model[0]).sort(), ['catatan', 'dibuat', 'foto', 'id', 'kategori', 'nama', 'ongkosMulai']); assert.deepEqual(Object.keys(k.model[0].foto[0]).sort(), ['b', 'k']);
});
test('foto berwajah tanpa izin tidak bisa terbit, termasuk lewat ubah', () => {
  const g = siap(); denganModel(g, 'model-0001', { berwajah: true }); assert.equal(kodeGalat(g.p('model.terbit', { id: 'model-0001' })), 'IZIN_WAJAH');
  assert.equal(denganModel(g, 'model-0001', { berwajah: true, izinWajah: true }).ok, true); assert.equal(g.p('model.terbit', { id: 'model-0001' }).ok, true);
  assert.equal(kodeGalat(denganModel(g, 'model-0001', { berwajah: true, izinWajah: false })), 'IZIN_WAJAH');
});
test('isian salah ditolak', () => {
  const g = siap(); for (const o of [-1, 1.5, 'abc']) assert.equal(kodeGalat(denganModel(g, 'model-0001', { ongkosMulai: o })), 'ISIAN');
  assert.equal(kodeGalat(g.p('model.simpan', { model: { id: '../x', nama: 'aa' } })), 'ISI_RUSAK'); assert.equal(kodeGalat(g.p('foto.unggah', { id: 'foto-salah', besar: 'PHN2Zz4', kecil: JPG })), 'FOTO');
  assert.equal(kodeGalat(g.p('profil.simpan', { profil: { ...PROFIL, wa: '0812' } })), 'ISIAN'); assert.equal(kodeGalat(g.p('profil.simpan', { profil: { ...PROFIL, namaTampilan: 'x' } })), 'ISIAN');
  assert.equal(kodeGalat(g.post({ mentah: 'bukan json' })), 'ISI_RUSAK');
});
