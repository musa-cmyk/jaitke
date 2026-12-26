import test from 'node:test';
import assert from 'node:assert/strict';
process.env.NODE_ENV = 'test';
import { register } from 'node:module';
// konfigurasi.js mengambil ID klien dan kunci API dari Vite; di sini diganti nilai uji.
register('data:text/javascript,' + encodeURIComponent(`export async function load(u,c,n){const r=await n(u,c);if(u.endsWith('/konfigurasi.js'))r.source=String(r.source).replace(/import\\.meta\\.env\\?\\.VITE_KUNCI_API \\?\\? '[^']*'/,"'kunci-uji'").replace(/import\\.meta\\.env\\?\\.VITE_ID_KLIEN \\?\\? '[^']*'/,"'id-uji'");return r}`));
const { buatDrive } = await import('./drive-tiruan.mjs');
const G = await import('../src/lib/google.js');
const { buatGudang } = await import('../src/lib/gudang.js');
const A = await import('../src/lib/aturan.js');
const JPG = new Blob([new Uint8Array([255, 216, 255])]), PROFIL = { nama: 'Jahit Contoh', namaTampilan: 'Jahit Contoh', wa: '081234567890' };
let drive;
test.beforeEach(t => { drive = buatDrive(); t.mock.method(globalThis, 'fetch', (u, o) => drive.tangani(u, o)); });
const jadi = nama => G.pasangTanda(drive.akun(nama), 3600);
async function ruang(nama, profil = PROFIL) { jadi(nama); const g = buatGudang(); await g.buka(); if (profil) await g.jalankan('profil.simpan', { profil }); await g.selesaikan(); return g; }
const idFoto = () => 'f-' + crypto.randomUUID();
async function tambah(g, id, lain = {}) { const f = idFoto(), berkas = await unggah(g, f); return (await g.jalankan('model.simpan', { berkas, model: { id, nama: 'Gamis', foto: [f], berwajah: false, ...lain } })).model; }
async function unggah(g, id) { const { b, k } = await g.jalankan('foto.unggah', { id, besar: JPG, kecil: JPG }); return { [id]: { b, k } }; }
const katalog = async g => (await g.selesaikan(), A.periksaKatalog(await G.unduhUmum(g.keadaan().katalog)));
const kode = k => ({ kode: k });

test('dua penjahit: id model sama pun tidak bertabrakan', async () => {
  const a = await ruang('ani', { ...PROFIL, namaTampilan: 'Ani Modiste' }); await tambah(a, 'model-0001', { nama: 'Kebaya Ani' }); await a.jalankan('model.terbit', { id: 'model-0001' }); await a.selesaikan();
  const b = await ruang('budi', { ...PROFIL, namaTampilan: 'Budi Tailor' }); await tambah(b, 'model-0001', { nama: 'Jas Budi' }); await b.jalankan('model.terbit', { id: 'model-0001' }); await b.selesaikan();
  jadi('ani'); await a.jalankan('profil.simpan', { profil: { ...PROFIL, namaTampilan: 'Ani Baru' } });
  const ka = await katalog(a), kb = await katalog(b);
  assert.notEqual(a.keadaan().katalog, b.keadaan().katalog);
  assert.deepEqual([ka.profil.namaTampilan, ka.model.map(m => m.nama)], ['Ani Baru', ['Kebaya Ani']]); assert.deepEqual([kb.profil.namaTampilan, kb.model.map(m => m.nama)], ['Budi Tailor', ['Jas Budi']]);
});
test('dua belas penjahit dengan id model yang sama tetap terpisah', async () => {
  const semua = []; for (let i = 0; i < 12; i++) semua.push(['p' + i, await ruang('p' + i, { ...PROFIL, namaTampilan: 'Usaha ' + i })]);
  const pemilik = new Map(semua.map(([n, g]) => [g.keadaan().akar, n]));
  for (const [n, g] of semua) { jadi(n); await tambah(g, 'model-0001', { nama: 'Model ' + n }); await g.jalankan('model.terbit', { id: 'model-0001' }); await g.selesaikan(); }
  for (const [n, g] of semua) { const k = await katalog(g); assert.equal(k.model.length, 1); assert.equal(k.model[0].nama, 'Model ' + n); assert.equal(pemilik.get(g.keadaan().akar), n); }
});
test('akun lain tidak bisa membaca atau mengubah data penjahit', async () => {
  const a = await ruang('ani'); await tambah(a, 'model-0001'); await a.selesaikan(); jadi('budi');
  for (const f of drive.milik('ani')) { await assert.rejects(G.unduh(f.id), kode('TIDAK_ADA')); await assert.rejects(G.isiBerkas(f.id, 'x', 'text/plain'), kode('TIDAK_ADA')); }
});
test('masuk dari HP kedua memakai folder yang sama', async () => {
  const a = await ruang('ani'); await tambah(a, 'model-0001'); const jumlah = drive.milik('ani').length, b = await ruang('ani', null);
  assert.equal(drive.milik('ani').length, jumlah); assert.equal(b.keadaan().katalog, a.keadaan().katalog); assert.equal(b.keadaan().model.length, 1); assert.equal(b.keadaan().profil.nama, 'Jahit Contoh');
});
test('dua HP satu akun: perubahan tidak saling menghapus, bentrokan diberi tahu', async () => {
  const a = await ruang('ani'), m = await tambah(a, 'model-0001'), b = await ruang('ani', null);
  await tambah(a, 'model-0002'); await tambah(b, 'model-0003'); assert.deepEqual((await ruang('ani', null)).keadaan().model.map(x => x.id).sort(), ['model-0001', 'model-0002', 'model-0003']);
  const isi = { id: 'model-0001', nama: 'Dari HP A', foto: m.foto.map(f => f.id), berwajah: false }; await new Promise(r => setTimeout(r, 5));
  await a.jalankan('model.simpan', { model: isi, dasar: m.diubah }); await assert.rejects(b.jalankan('model.simpan', { model: { ...isi, nama: 'Dari HP B' }, dasar: m.diubah }), kode('BENTROK'));
  await a.jalankan('model.simpan', { model: isi, dasar: m.diubah }); // kiriman ulang yang sama tidak dianggap bentrok
});
test('draf, sampah, dan data pribadi tidak pernah terbuka untuk umum', async () => {
  const g = await ruang('ani'), m = await tambah(g, 'model-0001', { rahasia: 'x' }), b = m.foto[0].b, umum = () => [drive.umum(b), drive.umum(m.foto[0].k)];
  const buka = async () => (await katalog(g)).model.length;
  assert.deepEqual([await buka(), ...umum()], [0, false, false]);
  await g.jalankan('model.terbit', { id: 'model-0001' }); assert.deepEqual([await buka(), ...umum()], [1, true, true]);
  await g.jalankan('model.tarik', { id: 'model-0001' }); assert.deepEqual([await buka(), ...umum()], [0, false, false]);
  await g.jalankan('model.terbit', { id: 'model-0001' }); await g.jalankan('model.hapus', { id: 'model-0001' }); assert.deepEqual([await buka(), ...umum()], [0, false, false]);
  await assert.rejects(g.jalankan('model.terbit', { id: 'model-0001' }), kode('ISIAN')); await g.jalankan('model.pulihkan', { id: 'model-0001' });
  for (const f of drive.milik('ani').filter(f => ['akar', 'pribadi', 'data', 'lembar'].includes(f.appProperties.jenis))) { assert.equal(drive.umum(f.id), false, f.name); await assert.rejects(G.unduhUmum(f.id), kode('LINK')); }
});
test('foto yang diganti di model terbit kembali pribadi', async () => {
  const g = await ruang('ani'), m = await tambah(g, 'model-0001'); await g.jalankan('model.terbit', { id: 'model-0001' }); const baru = idFoto(), berkas = await unggah(g, baru);
  const r = await g.jalankan('model.simpan', { berkas, model: { id: 'model-0001', nama: 'Gamis', foto: [baru], berwajah: false } }); await g.selesaikan(); assert.equal(drive.umum(m.foto[0].b), false); assert.equal(drive.umum(r.model.foto[0].b), true);
});
test('kiriman ganda dan unggahan ulang tidak menggandakan', async () => {
  const g = await ruang('ani'), f = idFoto(), foto = { id: f, besar: JPG, kecil: JPG }; const x = await g.jalankan('foto.unggah', foto), y = await g.jalankan('foto.unggah', { ...foto, ulang: true }); assert.deepEqual(x, y); const berkas = { [f]: x };
  assert.equal(drive.milik('ani').filter(x => x.appProperties.foto).length, 2); const model = { id: 'model-0001', nama: 'Gamis', foto: [f], berwajah: false };
  await Promise.all([g.jalankan('model.simpan', { berkas, model }), g.jalankan('model.simpan', { berkas, model })]); await Promise.all([g.jalankan('model.terbit', { id: 'model-0001' }), g.jalankan('model.terbit', { id: 'model-0001' })]); assert.equal((await katalog(g)).model.length, 1);
});
test('katalog yang gagal diperbarui disusulkan saat masuk berikutnya', async () => {
  const g = await ruang('ani'); await tambah(g, 'model-0001'); const id = g.keadaan().katalog; drive.gagal = r => r.m === 'PATCH' && r.jalur.endsWith(id) ? [403] : null;
  await g.jalankan('model.terbit', { id: 'model-0001' }); await assert.rejects(g.selesaikan()); assert.equal(A.periksaKatalog(await G.unduhUmum(id)).model.length, 0); drive.gagal = null;
  const b = await ruang('ani', null); assert.equal((await katalog(b)).model.length, 1);
});
test('tanda masuk habis: diberi tahu, lalu bisa dilanjutkan', async () => { const g = await ruang('ani'); drive.tanda = {}; await assert.rejects(tambah(g, 'model-0001'), kode('HARUS_MASUK')); assert.equal(G.tersambung(), false); jadi('ani'); await tambah(g, 'model-0001'); assert.equal(g.keadaan().model.length, 1); });
test('folder di Sampah: tidak diam-diam mulai dari kosong', async () => { await ruang('ani'); drive.milik('ani').find(f => f.appProperties.jenis === 'akar').trashed = true; await assert.rejects(ruang('ani', null), kode('TERHAPUS')); const g = buatGudang(); await g.buka(true); assert.equal(g.keadaan().profil, null); });
test('foto berwajah tanpa izin dan isian salah ditolak', async () => {
  const g = await ruang('ani'); await tambah(g, 'model-0001', { berwajah: true }); await assert.rejects(g.jalankan('model.terbit', { id: 'model-0001' }), kode('IZIN_WAJAH'));
  for (const o of [-1, 1.5, 'abc']) await assert.rejects(tambah(g, 'model-0002', { ongkosMulai: o }), kode('ISIAN')); await assert.rejects(g.jalankan('profil.simpan', { profil: { ...PROFIL, wa: '0812' } }), kode('ISIAN'));
});
test('salinan Sheet: rumus tetap teks', () => { const d = { ...A.dataKosong(), model: [{ nama: '=HYPERLINK("x")', kategori: 'A', ongkosMulai: 1000, status: 'draf', catatan: 'a\nb', dibuat: '2026-01-01', diubah: '2026-01-01' }] }, b = A.susunCsv(d).split('\r\n'); assert.equal(b.length, 2); assert.ok(b[1].startsWith(`"'=HYPERLINK(""x"")","A","1000","Draf","a b"`)); });
test('isi katalog asing diperiksa', () => {
  for (const j of [null, {}, { app: 'lain', model: [] }]) assert.throws(() => A.periksaKatalog(j), kode('LINK')); assert.throws(() => A.periksaKatalog({ app: 'jaitke', model: [], profil: { wa: 'javascript:1' } }), kode('LINK'));
  assert.equal(A.periksaKatalog({ app: 'jaitke', profil: null, model: [{ id: 'model-000001', foto: [{ b: 'https://jahat.id/x', k: '../..' }] }] }).model.length, 0);
});
test('hanya Drive API yang dipakai', async () => { const g = await ruang('ani'); await tambah(g, 'model-0001'); assert.ok(drive.catatan.every(c => /^\/(files|about)/.test(c.jalur))); });

const U = (id, jumlah, lain = {}) => ({ uang: { id: 'uang-' + id, jenis: 'masuk', jumlah, ket: '', tanggal: '2026-01-10', ...lain } });
test('uang: hitungan per bulan benar, termasuk pergantian tahun', async () => {
  const g = await ruang('ani'); for (const x of [U('0001', 150000), U('0002', 50000, { jenis: 'keluar' }), U('0003', 200000, { tanggal: '2025-12-31' }), U('0004', 75000, { tanggal: '2026-01-31' })]) await g.jalankan('uang.simpan', x);
  const { uang } = g.keadaan(), r = A.ringkasUang(uang, '2026-01'); assert.deepEqual([r.masuk, r.keluar, r.bersih, r.isi[0].id], [225000, 50000, 175000, 'uang-0004']); assert.equal(A.ringkasUang(uang, '2025-12').bersih, 200000);
  assert.deepEqual([A.geserBulan('2026-01', -1), A.geserBulan('2025-12', 1), A.geserBulan('2026-05', 0)], ['2025-12', '2026-01', '2026-05']);
});
test('uang: hapus tidak dihitung dan bisa dipulihkan; kiriman ganda sekali saja', async () => {
  const g = await ruang('ani'); await Promise.all([g.jalankan('uang.simpan', U('0001', 1000)), g.jalankan('uang.simpan', U('0001', 1000))]); assert.equal(g.keadaan().uang.length, 1);
  await g.jalankan('uang.simpan', U('0001', 1000, { dihapus: true })); assert.equal(A.ringkasUang(g.keadaan().uang, '2026-01').masuk, 0); await g.jalankan('uang.simpan', U('0001', 1000, { dihapus: false })); assert.equal(A.ringkasUang(g.keadaan().uang, '2026-01').masuk, 1000);
});
test('uang: isian salah ditolak', async () => { const g = await ruang('ani'); for (const x of [U('0001', 0), U('0001', null), U('0001', -5), U('0001', 1.5), U('0001', 10, { tanggal: '2026-02-31' }), U('0001', 10, { tanggal: '2026-13-01' }), U('0001', 10, { tanggal: '2099-01-01' }), U('0001', 10, { tanggal: '' })]) await assert.rejects(g.jalankan('uang.simpan', x), kode('ISIAN')); assert.equal(g.keadaan().uang.length, 0); });
test('uang: tidak pernah ada di katalog atau berkas umum, dan terpisah antarpenjahit', async () => {
  const a = await ruang('ani'); await tambah(a, 'model-0001'); await a.jalankan('uang.simpan', U('0001', 987654, { ket: 'Rahasia Ani' })); await a.jalankan('model.terbit', { id: 'model-0001' }); await new Promise(r => setTimeout(r, 20));
  for (const f of drive.milik('ani').filter(f => drive.umum(f.id) && f.isi)) assert.ok(!f.isi.includes('987654') && !f.isi.includes('Rahasia Ani'), f.name);
  const lembar = drive.milik('ani').find(f => f.appProperties.jenis === 'lembarUang'); assert.equal(drive.umum(lembar.id), false); assert.match(String(lembar.isi), /"2026-01-10","Rahasia Ani","987654",""/);
  const b = await ruang('budi'); assert.deepEqual(b.keadaan().uang, []);
});
test('uang: dua HP tidak saling menghapus, data lama tanpa catatan uang tetap terbuka', async () => {
  const a = await ruang('ani'), berkas = drive.milik('ani').find(f => f.appProperties.jenis === 'data'), isi = JSON.parse(berkas.isi); delete isi.uang; berkas.isi = Buffer.from(JSON.stringify(isi));
  const b = await ruang('ani', null); await b.jalankan('uang.simpan', U('0001', 1)); const { uang: u } = await a.jalankan('uang.simpan', U('0002', 2)); assert.equal(a.keadaan().uang.length, 2);
  await new Promise(r => setTimeout(r, 5)); await b.jalankan('uang.simpan', { ...U('0002', 3), dasar: u.diubah }); await assert.rejects(a.jalankan('uang.simpan', { ...U('0002', 4), dasar: u.diubah }), kode('BENTROK'));
});
test('banding bulan: berjalan dibandingkan sampai tanggal yang sama, bulan lewat dibandingkan penuh', () => {
  const c = (tanggal, jumlah, jenis = 'masuk') => ({ tanggal, jumlah, jenis, dibuat: '', dihapus: false }), u = [c('2026-11-05', 100), c('2026-11-28', 900), c('2026-12-03', 150), c('2026-12-04', 20, 'keluar'), c('2026-10-31', 50)];
  assert.deepEqual(A.bandingBulan(u, '2026-12', '2026-12-10'), { berjalan: true, lalu: '2026-11', ada: true, selisih: 30 }); assert.equal(A.bandingBulan(u, '2026-11', '2026-12-10').selisih, 950); assert.equal(A.bandingBulan(u, '2026-10', '2026-12-10').ada, false);
});

const mundurkan = (nama, hari) => { const b = drive.milik(nama).find(f => f.appProperties.jenis === 'data'), d = JSON.parse(b.isi); d.model[0].dibuang = new Date(Date.now() - hari * 864e5).toISOString(); b.isi = Buffer.from(JSON.stringify(d)); };
test('Sampah: sisa hari dihitung sejak dihapus, dan hilang saat dipulihkan', async () => {
  const g = await ruang('ani'); await tambah(g, 'model-0001'); const { model: m } = await g.jalankan('model.hapus', { id: 'model-0001' }), t = Date.parse(m.dibuang), H = 864e5;
  assert.deepEqual([0, 1, 29.5, 30, 45].map(n => A.sisaSampah(m, t + n * H).sisa), [30, 29, 1, 0, 0]); await new Promise(r => setTimeout(r, 5));
  assert.equal((await g.jalankan('model.hapus', { id: 'model-0001' })).model.dibuang, m.dibuang); assert.equal((await g.jalankan('model.pulihkan', { id: 'model-0001' })).model.dibuang, undefined);
});
test('Sampah: hanya yang lewat 30 hari yang dihapus, berikut fotonya', async () => {
  const g = await ruang('ani'), m = await tambah(g, 'model-0001'), lain = await tambah(g, 'model-0002'); await g.jalankan('model.hapus', { id: 'model-0001' });
  mundurkan('ani', 29); assert.equal((await ruang('ani', null)).keadaan().model.length, 2); assert.ok(!drive.berkas[m.foto[0].b].trashed);
  mundurkan('ani', 31); const b = await ruang('ani', null); assert.deepEqual(b.keadaan().model.map(x => x.id), ['model-0002']); assert.ok(drive.berkas[m.foto[0].b].trashed && drive.berkas[m.foto[0].k].trashed); assert.ok(!drive.berkas[lain.foto[0].b].trashed);
  assert.equal(JSON.parse(drive.milik('ani').find(f => f.appProperties.jenis === 'data').isi).foto[m.foto[0].id], undefined);
});
test('Sampah: gagal menghapus foto tidak menghalangi masuk, dan disusulkan', async () => {
  const g = await ruang('ani'); await tambah(g, 'model-0001'); await g.jalankan('model.hapus', { id: 'model-0001' }); mundurkan('ani', 31);
  drive.gagal = r => String(r.badan) === '{"trashed":true}' ? [403] : null; assert.equal((await ruang('ani', null)).keadaan().model.length, 1); drive.gagal = null; assert.equal((await ruang('ani', null)).keadaan().model.length, 0);
});
test('Sampah lewat waktu yang dipulihkan dari HP lain tidak ikut terhapus', async () => { const g = await ruang('ani'); await tambah(g, 'model-0001'); await g.jalankan('model.hapus', { id: 'model-0001' }); mundurkan('ani', 31); await g.jalankan('model.pulihkan', { id: 'model-0001' }); assert.equal((await ruang('ani', null)).keadaan().model[0].status, 'draf'); });
test('pesanan: tersimpan, tampil di katalog, bertahan saat model diubah', async () => {
  const g = await ruang('ani'), m = await tambah(g, 'model-0001'); await g.jalankan('model.terbit', { id: 'model-0001' }); await g.jalankan('model.pesanan', { id: 'model-0001', dipesan: 4 }); await g.jalankan('model.pesanan', { id: 'model-0001', dipesan: 4 });
  await g.jalankan('model.simpan', { model: { id: 'model-0001', nama: 'Gamis Baru', foto: m.foto.map(f => f.id), berwajah: false } }); assert.deepEqual((await katalog(g)).model.map(x => [x.nama, x.dipesan]), [['Gamis Baru', 4]]);
  for (const n of [-1, 1.5, 'x', 100001]) await assert.rejects(g.jalankan('model.pesanan', { id: 'model-0001', dipesan: n }), kode('ISIAN'));
  await g.jalankan('model.pesanan', { id: 'model-0001', dipesan: 0 }); assert.equal((await katalog(g)).model[0].dipesan, 0);
});
test('paling banyak dipesan: mulai 3 pesanan', () => { const m = (id, dipesan) => ({ id, dipesan }); assert.deepEqual([...A.palingDipesan([m('a', 2), m('b', 1)])], []); assert.deepEqual([...A.palingDipesan([m('a', 3), m('b', 7), m('c')])], ['b']); assert.deepEqual([...A.palingDipesan([])], []); });
test('rekap: batas tanggal ikut dihitung, bulan urut, catatan dihapus tidak dihitung', () => {
  const c = (tanggal, jumlah, jenis = 'masuk', dihapus = false) => ({ tanggal, jumlah, jenis, dihapus }), u = [c('2025-12-31', 1), c('2026-01-01', 100), c('2026-01-31', 30, 'keluar'), c('2026-12-31', 50), c('2026-06-01', 999, 'masuk', true), c('2027-01-01', 7)], r = A.rekapUang(u, '2026-01-01', '2026-12-31');
  assert.deepEqual([r.masuk, r.keluar, r.bersih, r.bulan.length], [150, 30, 120, 12]); assert.deepEqual([r.bulan[0], r.bulan[5].ada, r.bulan[11].bersih], [{ b: '2026-01', masuk: 100, keluar: 30, bersih: 70, ada: true }, false, 50]);
  assert.deepEqual(A.rekapUang(u, '2025-12-31', '2026-01-01').bulan.map(x => [x.b, x.bersih]), [['2025-12', 1], ['2026-01', 100]]);
});

/* Catatan tanpa internet */
const { bacaTunda, tundaUang, selesaiTunda, tandaiMasalah, pakaiPunyaHp, tumpuk, kosongkanTunda } = await import('../src/lib/tunda.js');
const wadah = new Map(); globalThis.localStorage = { getItem: k => wadah.get(k) ?? null, setItem: (k, v) => { if (wadah.penuh) throw new Error('penuh'); wadah.set(k, v); }, removeItem: k => wadah.delete(k) };
test.beforeEach(() => { wadah.clear(); wadah.penuh = false; });
const kirimTunda = async (g, akun) => { const daftar = bacaTunda(akun), hasil = await g.jalankan('uang.susulkan', { daftar }); hasil.forEach((x, i) => x.uang ? selesaiTunda(akun, daftar[i], x.uang) : tandaiMasalah(akun, daftar[i].uang.id, { kode: x.galat.kode, kini: x.kini })); return hasil; };
test('tunda: tersimpan per akun, isian salah ditolak, HP penuh diberi tahu', () => {
  tundaUang('ani', [], U('0001', 5).uang); assert.equal(bacaTunda('ani').length, 1); assert.deepEqual(bacaTunda('budi'), []);
  assert.throws(() => tundaUang('ani', [], U('0002', 0).uang), kode('ISIAN')); wadah.penuh = true; assert.throws(() => tundaUang('ani', [], U('0003', 5).uang), kode('HP_PENUH')); wadah.penuh = false; assert.equal(bacaTunda('ani').length, 1); kosongkanTunda('ani'); assert.equal(wadah.size, 0);
});
test('tunda: dikirim sekali walau balasan pertama hilang', async () => {
  const g = await ruang('ani'); tundaUang('ani', [], U('0001', 10).uang); tundaUang('ani', [], U('0002', 20).uang);
  await g.jalankan('uang.susulkan', { daftar: bacaTunda('ani') }); await kirimTunda(g, 'ani'); assert.deepEqual(bacaTunda('ani'), []); assert.deepEqual(g.keadaan().uang.map(u => u.jumlah), [10, 20]);
});
test('tunda: putus saat mengirim tidak menghilangkan catatan', async () => { const g = await ruang('ani'); tundaUang('ani', [], U('0001', 10).uang); drive.gagal = r => r.m === 'PATCH' ? [403] : null; await assert.rejects(kirimTunda(g, 'ani')); assert.equal(bacaTunda('ani').length, 1); drive.gagal = null; await kirimTunda(g, 'ani'); assert.equal((await ruang('ani', null)).keadaan().uang.length, 1); });
test('tunda: diubah lagi selama dikirim, perubahan terakhir ikut terkirim', async () => {
  const g = await ruang('ani'); tundaUang('ani', [], U('0001', 10).uang); const daftar = bacaTunda('ani'), [{ uang: jadi }] = await g.jalankan('uang.susulkan', { daftar }); await new Promise(r => setTimeout(r, 5));
  tundaUang('ani', g.keadaan().uang, U('0001', 99).uang); selesaiTunda('ani', daftar[0], jadi); assert.equal(bacaTunda('ani').length, 1); await kirimTunda(g, 'ani'); assert.deepEqual([bacaTunda('ani').length, g.keadaan().uang[0].jumlah], [0, 99]);
});
test('tunda: bentrok dengan HP lain ditandai, yang lain tetap terkirim, lalu bisa dipilih', async () => {
  const a = await ruang('ani'); const { uang: u } = await a.jalankan('uang.simpan', U('0001', 100)); await new Promise(r => setTimeout(r, 5)); await a.jalankan('uang.simpan', { ...U('0001', 200), dasar: u.diubah });
  tundaUang('ani', [u], U('0001', 300).uang, u.diubah); tundaUang('ani', [u], U('0001', 350).uang, 'diabaikan'); tundaUang('ani', [u], U('0002', 7).uang); await kirimTunda(a, 'ani');
  const [t, ...lain] = bacaTunda('ani'); assert.deepEqual([lain.length, t.masalah.kode, t.masalah.kini.jumlah, t.dasar], [0, 'BENTROK', 200, u.diubah]); assert.deepEqual(a.keadaan().uang.map(x => x.jumlah), [200, 7]); assert.deepEqual(tumpuk(a.keadaan().uang, [t]).map(x => x.jumlah), [350, 7]);
  pakaiPunyaHp('ani', 'uang-0001'); await kirimTunda(a, 'ani'); assert.deepEqual([bacaTunda('ani').length, a.keadaan().uang[0].jumlah], [0, 350]);
});

const T = (id, lain = {}) => ({ testimoni: { id: 'ucapan-' + id, nama: 'Bu Ani', isi: 'Rapi sekali', model: 'model-0001', izin: true, ...lain } });
test('ucapan: hanya dengan izin, tampil di katalog, dan tidak menyebut model yang disembunyikan', async () => {
  const g = await ruang('ani'); await tambah(g, 'model-0001'); for (const x of [{ izin: false }, { izin: 'ya' }, { isi: ' ' }, { nama: '' }]) await assert.rejects(g.jalankan('testimoni.simpan', T('0001', x))); assert.equal((await katalog(g)).testimoni.length, 0);
  await g.jalankan('testimoni.simpan', T('0001')); await g.jalankan('testimoni.simpan', T('0001')); let k = await katalog(g); assert.deepEqual(k.testimoni, [{ nama: 'Bu Ani', isi: 'Rapi sekali', model: null, foto: null }]);
  await g.jalankan('model.terbit', { id: 'model-0001' }); assert.equal((await katalog(g)).testimoni[0].model, 'model-0001'); await g.jalankan('testimoni.hapus', { id: 'ucapan-0001' }); assert.equal((await katalog(g)).testimoni.length, 0);
});
test('ucapan: data lama tetap terbuka, bentrok diberi tahu, jumlah dibatasi', async () => {
  const g = await ruang('ani'), b = drive.milik('ani').find(f => f.appProperties.jenis === 'data'), d = JSON.parse(b.isi); delete d.testimoni; b.isi = Buffer.from(JSON.stringify(d)); const h = await ruang('ani', null); assert.deepEqual(h.keadaan().testimoni, []);
  const { testimoni: [t] } = await h.jalankan('testimoni.simpan', T('0001')); await new Promise(r => setTimeout(r, 5)); await h.jalankan('testimoni.simpan', { ...T('0001', { isi: 'Bagus' }), dasar: t.diubah }); await assert.rejects(g.jalankan('testimoni.simpan', { ...T('0001', { isi: 'Lain' }), dasar: t.diubah }), kode('BENTROK'));
  const x = { ...A.dataKosong(), testimoni: Array.from({ length: 30 }, (_, i) => ({ id: 'x' + i })) }; assert.throws(() => A.simpanTestimoni(x, T('0002').testimoni), kode('ISIAN'));
});
const { pdfRekap, bersihkan } = await import('../src/lib/pdf.js'), { pecah, waRapi } = await import('../src/lib/promosi.js');
test('PDF: letak benda benar, teks aman, banyak halaman', () => {
  const u = Array.from({ length: 120 }, (_, i) => ({ tanggal: '2026-01-10', jenis: i % 2 ? 'masuk' : 'keluar', jumlah: 1000 + i, ket: i ? 'Kain (katun) \\ 🎉 sangat panjang '.repeat(4) : ')Tj ET', dibuat: '' })), s = Buffer.from(pdfRekap({ nama: 'Jahit “Bu Siti”', waktu: '2026', dibuat: 'x', rekap: A.rekapUang(u, '2026-01-01', '2026-02-28'), catatan: u, namaBulan: b => b, tanggal: t => t })).toString('latin1');
  const [, awal] = s.match(/startxref\n(\d+)/); assert.ok(s.slice(awal).startsWith('xref')); [...s.slice(awal).matchAll(/(\d{10}) 00000 n/g)].forEach(([, p], i) => assert.ok(s.slice(Number(p)).startsWith(`${i + 1} 0 obj`)));
  for (const [, n, isi] of s.matchAll(/\/Length (\d+) >>\nstream\n([\s\S]*?)\nendstream/g)) assert.equal(isi.length, Number(n)); assert.ok(Number(s.match(/\/Count (\d+)/)[1]) >= 4); assert.ok(s.includes('(\\)Tj ET)')); assert.equal(bersihkan('“Bu” 🎉 – é'), '"Bu" - é');
});
test('promosi: nama panjang dipotong, nomor WA mudah dibaca', () => { const ukur = t => t.length; assert.deepEqual(pecah('Gamis motif silang untuk pesta', ukur, 12, 2), ['Gamis motif', 'silang untu…']); assert.deepEqual(pecah('Rok', ukur, 12, 2), ['Rok']); assert.deepEqual(pecah('Superpanjangsekalinama', ukur, 10, 2), ['Superpanj…']); assert.equal(waRapi('6281234567890'), '0812-3456-7890'); });

test('riwayat: cari di semua bulan, saring, dan kelompok per hari', () => {
  const c = (id, tanggal, jenis, jumlah, ket, dihapus = false) => ({ id, tanggal, jenis, jumlah, ket, dihapus, dibuat: '2026-01-0' + id }), u = [c(1, '2026-12-24', 'masuk', 250000, 'Gamis Bu Ani'), c(2, '2026-12-24', 'keluar', 40000, 'Benang'), c(3, '2026-12-20', 'masuk', 5000, ''), c(4, '2025-01-02', 'masuk', 9000, 'Rok bu ani'), c(5, '2026-12-24', 'masuk', 1, 'Bu Ani batal', true)], id = o => A.cariUang(u, { bulan: '2026-12', ...o }).map(x => x.id);
  assert.deepEqual(id({}), [2, 1, 3]); assert.deepEqual(id({ jenis: 'keluar' }), [2]); assert.deepEqual(id({ cari: ' ANI  bu ' }), [1, 4]); assert.deepEqual(id({ cari: 'Rp40.000' }), [2]); assert.deepEqual(id({ cari: '250000' }), [1]); assert.deepEqual(id({ cari: '(' }), []);
  assert.deepEqual(A.kelompokHari(A.cariUang(u, { bulan: '2026-12' })).map(x => [x.tanggal, x.isi.length, x.bersih]), [['2026-12-24', 2, 210000], ['2026-12-20', 1, 5000]]);
});

/* Menyimpan cepat, katalog menyusul di belakang layar */
test('simpan selesai setelah satu baca dan satu tulis; katalog menyusul', async () => {
  const lapor = []; jadi('ani'); const g = buatGudang(k => lapor.push(k)); await g.buka(); await g.jalankan('profil.simpan', { profil: PROFIL }); await g.selesaikan(); await new Promise(r => setTimeout(r, 30)); lapor.length = 0;
  const id = g.keadaan().katalog, tahan = Promise.withResolvers(), asli = drive.tangani; drive.catatan.length = 0; drive.tangani = async (u, o) => { if (o?.method === 'PATCH' && u.includes(id)) await tahan.promise; return asli(u, o); };
  await g.jalankan('profil.simpan', { profil: { ...PROFIL, daerah: 'Baru' } }); const jalur = drive.catatan.map(c => c.m).slice(0, 2); assert.deepEqual(jalur, ['GET', 'PATCH']); assert.equal(g.sibuk(), true); tahan.resolve(); await g.selesaikan(); assert.deepEqual(lapor, ['jalan', 'selesai']); assert.equal((await katalog(g)).profil.daerah, 'Baru');
});
test('draf tidak menyentuh katalog, dan tetap dianggap selaras', async () => { const g = await ruang('ani'), id = g.keadaan().katalog; drive.catatan.length = 0; await tambah(g, 'model-0001'); assert.equal(g.sibuk(), false); assert.ok(!drive.catatan.some(c => c.jalur.endsWith(id))); drive.catatan.length = 0; await ruang('ani', null); assert.ok(!drive.catatan.some(c => c.m === 'PATCH' && c.jalur.endsWith(id))); });
test('simpan sekaligus terbit; bila tidak boleh terbit, tidak ada yang tersimpan setengah', async () => {
  const g = await ruang('ani'), f = idFoto(), berkas = await unggah(g, f), model = { id: 'model-0001', nama: 'Gamis', foto: [f], berwajah: false }; await assert.rejects(g.jalankan('model.simpan', { berkas, model: { ...model, berwajah: true }, terbit: true }), kode('IZIN_WAJAH')); assert.equal((await ruang('ani', null)).keadaan().model.length, 0);
  const { model: m } = await g.jalankan('model.simpan', { berkas, model, terbit: true }); assert.equal(m.status, 'terbit'); assert.equal((await katalog(g)).model.length, 1); assert.ok(drive.umum(m.foto[0].b));
});
test('beberapa simpanan beruntun: katalog akhir memuat semuanya', async () => { const g = await ruang('ani'); await Promise.all(['0001', '0002', '0003'].map(async n => { const m = await tambah(g, 'model-' + n); await g.jalankan('model.terbit', { id: m.id }); })); assert.equal((await katalog(g)).model.length, 3); });
test('simpanan HP lain selama katalog diperbarui tidak tertimpa', async () => {
  const a = await ruang('ani'), b = await ruang('ani', null), id = a.keadaan().katalog, asli = drive.tangani; let sekali = true;
  drive.tangani = async (u, o) => { if (sekali && o?.method === 'PATCH' && u.includes(id)) { sekali = false; await b.jalankan('uang.simpan', U('0009', 5)); } return asli(u, o); };
  await a.jalankan('profil.simpan', { profil: { ...PROFIL, daerah: 'X' } }); await a.selesaikan(); const d = (await ruang('ani', null)).keadaan(); assert.deepEqual([d.uang.length, d.profil.daerah], [1, 'X']);
});
test('foto batal dipakai dibuang, yang sudah dipakai tidak', async () => { const g = await ruang('ani'), f = idFoto(), x = (await unggah(g, f))[f]; await g.jalankan('foto.batal', { id: f, ...x }); assert.ok(drive.berkas[x.b].trashed && drive.berkas[x.k].trashed); const m = await tambah(g, 'model-0001'); await g.jalankan('foto.batal', m.foto[0]); assert.ok(!drive.berkas[m.foto[0].b].trashed); });
test('foto pelanggan: tampil selama ucapannya ada, lalu dibuang', async () => {
  const g = await ruang('ani'), [f1, f2] = [idFoto(), idFoto()], b1 = await unggah(g, f1), b2 = await unggah(g, f2); await assert.rejects(g.jalankan('testimoni.simpan', T('0001', { foto: f1 })), kode('FOTO'));
  const { testimoni: [t] } = await g.jalankan('testimoni.simpan', { ...T('0001', { foto: f1 }), berkas: b1 }); assert.equal(t.foto.id, f1); assert.deepEqual((await katalog(g)).testimoni[0].foto, b1[f1]); assert.ok(drive.umum(b1[f1].k)); await assert.rejects(g.jalankan('testimoni.simpan', T('0002', { foto: f1 })), kode('FOTO'));
  await g.jalankan('testimoni.simpan', { ...T('0001', { foto: f2 }), berkas: b2 }); assert.deepEqual((await katalog(g)).testimoni[0].foto, b2[f2]); assert.ok(drive.berkas[b1[f1].b].trashed && !drive.umum(b1[f1].b));
  await g.jalankan('testimoni.hapus', { id: 'ucapan-0001' }); await g.selesaikan(); assert.ok(drive.berkas[b2[f2].k].trashed); const d = JSON.parse(drive.milik('ani').find(x => x.appProperties.jenis === 'data').isi); assert.deepEqual([d.foto, d.fotoBuang], [{}, []]);
});
test('jasa kecil: tersimpan, tampil di katalog, isian salah ditolak, bentrok diberi tahu', async () => {
  const J = (id, lain = {}) => ({ jasa: { id: 'jasa-' + id, nama: 'Menambal sobek', ongkos: 10000, pas: true, ket: 'Bisa ditunggu', ...lain } }), g = await ruang('ani'); for (const x of [{ nama: 'a' }, { ongkos: -1 }, { ongkos: 1.5 }]) await assert.rejects(g.jalankan('jasa.simpan', J('0001', x)), kode('ISIAN'));
  const { jasa: [j] } = await g.jalankan('jasa.simpan', J('0001')); await g.jalankan('jasa.simpan', J('0002', { nama: '<b>Potong</b>', ongkos: null, pas: false, ket: '' })); assert.deepEqual((await katalog(g)).jasa, [{ nama: 'Menambal sobek', ongkos: 10000, pas: true, ket: 'Bisa ditunggu' }, { nama: '<b>Potong</b>', ongkos: null, pas: false, ket: '' }]);
  await new Promise(r => setTimeout(r, 5)); await g.jalankan('jasa.simpan', { ...J('0001', { ongkos: 12000 }), dasar: j.diubah }); await assert.rejects(g.jalankan('jasa.simpan', { ...J('0001', { ongkos: 15000 }), dasar: j.diubah }), kode('BENTROK')); await g.jalankan('jasa.hapus', { id: 'jasa-0001' }); assert.equal((await katalog(g)).jasa.length, 1);
});

test('data contoh: penuh, sah menurut aturan yang sama, dan semua pilihannya bekerja', async () => {
  const { dataContoh, CONTOH } = await import('../src/contoh.js'), { buatGudangContoh } = await import('../src/lib/gudangcontoh.js'), d = dataContoh();
  assert.ok(CONTOH.model.length >= 15 && CONTOH.testimoni.length >= 8 && CONTOH.jasa.length >= 8 && d.uang.length > 150); assert.ok(d.uang.every(u => u.tanggal <= A.hariIni() && u.jumlah > 0)); assert.ok(!CONTOH.model.some(m => m.foto.some(f => !f.k.startsWith('data:'))));
  for (const m of d.model) A.simpanModel(structuredClone(d), { ...m }); for (const t of d.testimoni) A.simpanTestimoni(structuredClone(d), { ...t, izin: true }); for (const j of d.jasa) A.simpanJasa(structuredClone(d), j); A.rapikanProfil(d.profil);
  drive.catatan.length = 0; const g = buatGudangContoh(); await g.jalankan('model.tarik', { id: 'contoh-1' }); await g.jalankan('model.hapus', { id: 'contoh-2' }); await g.jalankan('profil.simpan', { profil: { ...PROFIL } }); const [hasil] = await g.jalankan('uang.susulkan', { daftar: [U('0001', 5)] }); assert.equal(hasil.uang?.jumlah, 5, 'bentuknya sama dengan gudang asli'); await g.jalankan('testimoni.hapus', { id: 'ucapan-contoh-1' }); assert.equal(drive.catatan.length, 0); assert.equal(buatGudangContoh().keadaan().model.find(m => m.id === 'contoh-1').status, 'terbit');
});
test('tanda petik otomatis tidak dobel, ongkos jasa mudah dibaca', async () => {
  const { kutip, ongkosJasa } = await import('../src/lib/toko.js'); assert.deepEqual(['"Bagus"', '“Bagus”', ' Bagus ', 'Kata ibu "pas"', '"Rapi" dan "cepat"'].map(kutip), ['Bagus', 'Bagus', 'Bagus', 'Kata ibu "pas"', '"Rapi" dan "cepat"']); assert.deepEqual([{ ongkos: 10000, pas: true }, { ongkos: 10000 }, {}].map(ongkosJasa), ['Rp10.000', 'Mulai Rp10.000', 'Tanya harga']);
});
