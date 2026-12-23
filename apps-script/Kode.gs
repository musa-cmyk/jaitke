/**
 * Jaitke - skrip milik penjahit. Semua data tetap di akun Google Anda.
 * Dibuat oleh musa-cmyk · Ruang Digital · https://github.com/musa-cmyk/jaitke
 * Lisensi GPL-3.0-or-later dengan ketentuan tambahan di berkas NOTICE.
 */
var VERSI = 1;
var MENIT = 60 * 1000, HARI = 24 * 60 * MENIT;
var BATAS_GAGAL = 5, MAKS_FOTO = 5, MAKS_SESI = 10;
var LEMBAR = { model: ['id', 'nama', 'kategori', 'ongkos mulai', 'status', 'diubah', 'data (jangan diubah)'], foto: ['id', 'data (jangan diubah)'] };

/* ---------- Menu di Google Sheet ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Jaitke').addItem('1. Siapkan', 'siapkan').addItem('2. Buat kode pemasangan', 'buatKodePemasangan').addItem('3. Ganti kata sandi', 'buatKodePemasangan').addToUi();
}

function siapkan() {
  var p = prop();
  if (!p.getProperty('folderKatalog')) {
    var utama = DriveApp.createFolder('Jaitke'), katalog = utama.createFolder('Katalog (bisa dilihat umum)');
    katalog.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    p.setProperty('folderPribadi', utama.createFolder('Pribadi').getId());
    p.setProperty('folderKatalog', katalog.getId());
  }
  if (!p.getProperty('garam')) p.setProperty('garam', acak());
  Object.keys(LEMBAR).forEach(lembar);
  pesan('Jaitke siap. Lanjutkan dengan menerbitkan skrip sebagai aplikasi web, lalu buat kode pemasangan.');
}

function buatKodePemasangan() {
  var p = prop();
  if (!p.getProperty('garam')) return pesan('Jalankan "1. Siapkan" dulu.');
  var kode = acak().slice(0, 10).toUpperCase();
  p.setProperty('kodePasang', JSON.stringify({ sidik: sidik(kode), sampai: Date.now() + 30 * MENIT }));
  pesan('Kode pemasangan: ' + kode + '\n\nBerlaku 30 menit dan hanya sekali pakai. Jangan bagikan ke siapa pun.');
  return kode;
}

function pesan(teksnya) { SpreadsheetApp.getUi().alert(teksnya); }

/* ---------- Pintu masuk ---------- */
function doGet(e) {
  var a = (e && e.parameter) || {};
  if (!a.aksi) return ContentService.createTextOutput('Skrip Jaitke aktif. Salin alamat halaman ini ke aplikasi Jaitke.');
  return jawab(function () {
    if (a.aksi === 'katalog') return katalog();
    if (a.aksi === 'foto') return fotoKatalog(String(a.id || ''));
    if (a.aksi === 'garam') return { garam: wajibSiap('garam'), terpasang: !!prop().getProperty('sandi'), versi: VERSI };
    throw galat('AKSI_TIDAK_DIKENAL', 'Permintaan tidak dikenal.');
  });
}

function doPost(e) {
  return jawab(function () {
    var m;
    try { m = JSON.parse(e.postData.contents); } catch (g) { throw galat('ISI_RUSAK', 'Data yang dikirim tidak terbaca.'); }
    var d = m.data || {};
    wajibSiap('garam');
    if (m.aksi === 'pasang') return terkunci(function () { return pasang(d); });
    if (m.aksi === 'masuk') return terkunci(function () { return masuk(d); });
    if (!Object.prototype.hasOwnProperty.call(AKSI, m.aksi)) throw galat('AKSI_TIDAK_DIKENAL', 'Permintaan tidak dikenal.');
    if (!sesiSah(m.sesi)) throw galat('HARUS_MASUK', 'Silakan masuk lagi.');
    var aksi = AKSI[m.aksi];
    if (!aksi.ubah) return aksi.jalan(d, m.sesi);
    return terkunci(function () {
      var hasil = aksi.jalan(d, m.sesi);
      CacheService.getScriptCache().remove('katalog');
      return hasil;
    });
  });
}

var AKSI = {
  'keluar': { ubah: true, jalan: function (d, sesi) { var s = daftarSesi(); delete s[sidik(sesi)]; simpanSesi(s); return {}; } },
  'profil.ambil': { jalan: function () { return { profil: profil(), versi: VERSI }; } },
  'profil.simpan': { ubah: true, jalan: simpanProfil },
  'foto.unggah': { ubah: true, jalan: unggahFoto },
  'foto.ambil': { jalan: function (d) { var f = cari('foto', d.id); if (!f) throw galat('TIDAK_ADA', 'Foto tidak ditemukan.'); return isiBerkas(d.besar ? f.b : f.k); } },
  'model.daftar': { jalan: function () { return { model: semua('model').map(lengkapiFoto) }; } },
  'model.simpan': { ubah: true, jalan: simpanModel },
  'model.terbit': { ubah: true, jalan: function (d) { return ubahStatus(d.id, 'terbit'); } },
  'model.tarik': { ubah: true, jalan: function (d) { return ubahStatus(d.id, 'draf'); } },
  'model.hapus': { ubah: true, jalan: function (d) { return ubahStatus(d.id, 'sampah'); } },
  'model.pulihkan': { ubah: true, jalan: function (d) { return ubahStatus(d.id, 'draf'); } }
};

/* ---------- Masuk dan sesi ---------- */
function pasang(d) {
  cekTunggu();
  var k = JSON.parse(prop().getProperty('kodePasang') || 'null');
  if (!k || k.sampai < Date.now() || k.sidik !== sidik(String(d.kodePasang || '').trim().toUpperCase())) {
    catatGagal();
    throw galat('KODE_TIDAK_SAH', 'Kode pemasangan salah atau sudah tidak berlaku. Buat kode baru dari menu Jaitke di Sheet.');
  }
  prop().setProperty('sandi', sidik(hasilSandi(d.hasil)));
  prop().deleteProperty('kodePasang');
  prop().deleteProperty('gagal');
  simpanSesi({});
  return { sesi: sesiBaru() };
}

function masuk(d) {
  cekTunggu();
  var s = prop().getProperty('sandi');
  if (!s) throw galat('BELUM_DIPASANG', 'Kata sandi belum dibuat. Lakukan pemasangan dulu.');
  if (s !== sidik(hasilSandi(d.hasil))) { catatGagal(); throw galat('SANDI_SALAH', 'Kata sandi salah.'); }
  prop().deleteProperty('gagal');
  return { sesi: sesiBaru() };
}

function hasilSandi(h) { if (!/^[0-9a-f]{64}$/.test(String(h))) throw galat('ISI_RUSAK', 'Kata sandi tidak terbaca.'); return h; }

function cekTunggu() {
  var g = JSON.parse(prop().getProperty('gagal') || '{}');
  if (g.sampai > Date.now()) throw galat('TUNGGU', 'Terlalu banyak percobaan. Coba lagi ' + Math.ceil((g.sampai - Date.now()) / MENIT) + ' menit lagi.');
}

function catatGagal() {
  var g = JSON.parse(prop().getProperty('gagal') || '{}'), n = (g.sampai ? 0 : g.n || 0) + 1;
  prop().setProperty('gagal', JSON.stringify(n >= BATAS_GAGAL ? { n: n, sampai: Date.now() + 15 * MENIT } : { n: n }));
}

function daftarSesi() { return JSON.parse(prop().getProperty('sesi') || '{}'); }
function simpanSesi(s) { prop().setProperty('sesi', JSON.stringify(s)); }
function sesiSah(t) { return !!t && daftarSesi()[sidik(String(t))] > Date.now(); }

function sesiBaru() {
  var s = daftarSesi(), t = acak() + acak(), baru = {};
  Object.keys(s).filter(function (k) { return s[k] > Date.now(); }).sort(function (a, b) { return s[b] - s[a]; }).slice(0, MAKS_SESI - 1).forEach(function (k) { baru[k] = s[k]; });
  baru[sidik(t)] = Date.now() + 30 * HARI;
  simpanSesi(baru);
  return t;
}

/* ---------- Profil ---------- */
function profil() { return JSON.parse(prop().getProperty('profil') || 'null'); }

function simpanProfil(d) {
  var x = d.profil || {}, tampil = teks(x.namaTampilan, 30), lama = bilangan(x.lamaHari);
  var hasil = { nama: teks(x.nama, 60), namaTampilan: tampil, daerah: teks(x.daerah, 60), wa: String(x.wa || ''), status: x.status === 'penuh' ? 'penuh' : 'buka', lamaHari: lama && lama <= 365 ? lama : null, tentang: teks(x.tentang, 400) };
  if (hasil.nama.length < 2) throw galat('ISIAN', 'Nama usaha wajib diisi.');
  if (tampil.length === 1) throw galat('ISIAN', 'Nama aplikasi minimal 2 huruf, atau kosongkan.');
  if (!/^62\d{8,13}$/.test(hasil.wa)) throw galat('ISIAN', 'Nomor WhatsApp belum benar.');
  prop().setProperty('profil', JSON.stringify(hasil));
  return { profil: hasil };
}

/* ---------- Foto ---------- */
function unggahFoto(d) {
  var id = idSah(d.id), ada = cari('foto', id);
  if (ada) return { foto: { id: id } };
  var f = DriveApp.getFolderById(wajibSiap('folderPribadi'));
  var b = gambar(d.besar, id + '-besar.jpg'), k = gambar(d.kecil, id + '-kecil.jpg');
  tulis('foto', { id: id, b: f.createFile(b).getId(), k: f.createFile(k).getId() });
  return { foto: { id: id } };
}

function gambar(isi, nama) {
  isi = String(isi || '');
  if (isi.length > 2500000 || isi.indexOf('/9j/') !== 0) throw galat('FOTO', 'Foto tidak terbaca atau terlalu besar.');
  return Utilities.newBlob(Utilities.base64Decode(isi), 'image/jpeg', nama);
}

function isiBerkas(id) { return { isi: Utilities.base64Encode(DriveApp.getFileById(id).getBlob().getBytes()) }; }

function fotoKatalog(id) {
  var boleh = katalog().model.some(function (m) { return m.foto.some(function (f) { return f.b === id || f.k === id; }); });
  if (!boleh) throw galat('TIDAK_ADA', 'Foto tidak ditemukan.');
  return isiBerkas(id);
}

function lengkapiFoto(m) {
  var s = {}; Object.keys(m).forEach(function (k) { s[k] = m[k]; });
  s.foto = m.foto.map(function (id) { return cari('foto', id); }).filter(Boolean);
  return s;
}

/** Foto model yang terbit ada di folder umum; selain itu di folder pribadi. */
function aturFolder(ids, umum) {
  var tujuan = DriveApp.getFolderById(wajibSiap(umum ? 'folderKatalog' : 'folderPribadi'));
  ids.forEach(function (id) { var f = cari('foto', id); if (f) [f.b, f.k].forEach(function (b) { DriveApp.getFileById(b).moveTo(tujuan); }); });
}

/* ---------- Model ---------- */
function simpanModel(d) {
  var x = d.model || {}, id = idSah(x.id), lama = cari('model', id), kini = new Date().toISOString();
  var foto = (Array.isArray(x.foto) ? x.foto : []).map(String).filter(function (f, i, a) { return a.indexOf(f) === i; });
  if (foto.length > MAKS_FOTO) throw galat('ISIAN', 'Paling banyak ' + MAKS_FOTO + ' foto.');
  if (foto.some(function (f) { return !cari('foto', f); })) throw galat('FOTO', 'Ada foto yang belum selesai diunggah.');
  if (foto.length && semua('model').some(function (m) { return m.id !== id && m.foto.some(function (f) { return foto.indexOf(f) >= 0; }); })) throw galat('FOTO', 'Foto sudah dipakai model lain.');
  var m = { id: id, nama: teks(x.nama, 80), kategori: teks(x.kategori, 30) || 'Lainnya', ongkosMulai: bilangan(x.ongkosMulai), catatan: teks(x.catatan, 600), foto: foto, berwajah: x.berwajah !== false, izinWajah: x.izinWajah === true, status: lama ? lama.status : 'draf', dibuat: lama ? lama.dibuat : kini, diubah: kini };
  if (m.nama.length < 2) throw galat('ISIAN', 'Nama model wajib diisi.');
  if (m.status === 'terbit') cekTerbit(m);
  if (lama) aturFolder(lama.foto.filter(function (f) { return foto.indexOf(f) < 0; }), false);
  aturFolder(foto, m.status === 'terbit');
  tulis('model', m);
  return { model: lengkapiFoto(m) };
}

function cekTerbit(m) {
  if (!m.foto.length) throw galat('ISIAN', 'Tambahkan minimal satu foto sebelum menerbitkan.');
  if (m.berwajah && !m.izinWajah) throw galat('IZIN_WAJAH', 'Pastikan orang di foto sudah mengizinkan.');
  if (!profil()) throw galat('PROFIL', 'Isi profil usaha dulu supaya pelanggan bisa menghubungi Anda.');
}

function ubahStatus(id, status) {
  var m = cari('model', id);
  if (!m) throw galat('TIDAK_ADA', 'Model tidak ditemukan.');
  if (status === 'terbit') { if (m.status === 'sampah') throw galat('ISIAN', 'Pulihkan model ini dulu.'); cekTerbit(m); }
  aturFolder(m.foto, status === 'terbit');
  m.status = status; m.diubah = new Date().toISOString();
  tulis('model', m);
  return { model: lengkapiFoto(m) };
}

/* ---------- Katalog umum: hanya bidang yang disebut di sini ---------- */
function katalog() {
  var c = CacheService.getScriptCache(), simpanan = c.get('katalog');
  if (simpanan) return JSON.parse(simpanan);
  wajibSiap('garam');
  var p = profil();
  var hasil = {
    versi: VERSI,
    profil: p && { nama: p.nama, namaTampilan: p.namaTampilan, daerah: p.daerah, wa: p.wa, status: p.status, lamaHari: p.lamaHari, tentang: p.tentang },
    model: semua('model').filter(function (m) { return m.status === 'terbit'; }).map(lengkapiFoto).map(function (m) {
      return { id: m.id, nama: m.nama, kategori: m.kategori, ongkosMulai: m.ongkosMulai, catatan: m.catatan, dibuat: m.dibuat, foto: m.foto.map(function (f) { return { b: f.b, k: f.k }; }) };
    }).sort(function (a, b) { return a.dibuat < b.dibuat ? 1 : -1; })
  };
  try { c.put('katalog', JSON.stringify(hasil), 60); } catch (g) { /* terlalu besar untuk disimpan sementara */ }
  return hasil;
}

/* ---------- Penyimpanan di Sheet ---------- */
var _baris = {};
function lembar(nama) {
  var s = SpreadsheetApp.getActive(), l = s.getSheetByName(nama);
  if (!l) { l = s.insertSheet(nama); l.getRange(1, 1, 1, LEMBAR[nama].length).setValues([LEMBAR[nama]]); }
  return l;
}

function semua(nama) {
  if (!_baris[nama]) _baris[nama] = lembar(nama).getDataRange().getValues().slice(1).map(function (b) { return JSON.parse(b[LEMBAR[nama].length - 1]); });
  return _baris[nama];
}

function cari(nama, id) { return semua(nama).filter(function (x) { return x.id === id; })[0] || null; }

function tulis(nama, x) {
  var isi = semua(nama), i = isi.map(function (y) { return y.id; }).indexOf(x.id);
  if (i < 0) { i = isi.length; isi.push(x); } else isi[i] = x;
  var b = nama === 'model' ? [x.id, x.nama, x.kategori, x.ongkosMulai === null ? '' : x.ongkosMulai, x.status, x.diubah, JSON.stringify(x)] : [x.id, JSON.stringify(x)];
  lembar(nama).getRange(i + 2, 1, 1, b.length).setValues([b.map(function (v) { return typeof v === 'string' && /^[=+\-@']/.test(v) ? "'" + v : v; })]);
}

/* ---------- Alat kecil ---------- */
function prop() { return PropertiesService.getScriptProperties(); }
function wajibSiap(k) { var v = prop().getProperty(k); if (!v) throw galat('BELUM_SIAP', 'Skrip belum disiapkan. Jalankan "1. Siapkan" dari menu Jaitke di Sheet.'); return v; }
function teks(v, maks) { return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, maks); }
function bilangan(v) { if (v === '' || v === null || v === undefined) return null; var n = Number(v); if (!isFinite(n) || n <= 0 || Math.floor(n) !== n || n > 1e9) throw galat('ISIAN', 'Angka harus bulat dan lebih dari 0.'); return n; }
function idSah(v) { if (!/^[a-z0-9-]{8,40}$/.test(String(v))) throw galat('ISI_RUSAK', 'Tanda pengenal data tidak sah.'); return String(v); }
function acak() { return Utilities.getUuid().replace(/-/g, ''); }
function sidik(t) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t + '|' + prop().getProperty('garam'), Utilities.Charset.UTF_8).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }
function galat(kode, pesannya) { var g = new Error(pesannya); g.kode = kode; return g; }

function terkunci(fungsi) {
  var k = LockService.getScriptLock();
  if (!k.tryLock(15000)) throw galat('SIBUK', 'Sedang memproses perintah lain. Coba lagi sebentar.');
  try { _baris = {}; return fungsi(); } finally { SpreadsheetApp.flush(); k.releaseLock(); }
}

function jawab(fungsi) {
  var h;
  try { h = { ok: true, data: fungsi() }; } catch (g) {
    if (!g.kode) console.error(g);
    h = { ok: false, galat: { kode: g.kode || 'GANGGUAN', pesan: g.kode ? g.message : 'Terjadi gangguan di Google. Coba lagi sebentar.' } };
  }
  return ContentService.createTextOutput(JSON.stringify(h)).setMimeType(ContentService.MimeType.JSON);
}
