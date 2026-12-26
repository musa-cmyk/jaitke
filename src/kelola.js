import './gaya/huruf.js';
import './gaya/beranda.css';
import './gaya/kelola.css';
import { h, isi, dialog, kabar, salin, simpanan, tulisanLogo, bintang } from './lib/dom.js';
import { linkKatalog, namaTampil, ongkos, rapikanWa, rupiah } from './lib/toko.js';
import { buatGudangContoh } from './lib/gudangcontoh.js';
import { kartuUcapan, isiJasa } from './lib/kartu.js';
import { gambarPromosi } from './lib/promosi.js';
import { pdfRekap } from './lib/pdf.js';
import { tombolBerkas } from './lib/berkas.js';
import { unduhFotoUmum, masuk, muatPustaka, siapDipakai, tersambung as tersambungGoogle, putuskan } from './lib/google.js';
import { buatGudang } from './lib/gudang.js';
import { Galat, hariIni, ringkasUang, geserBulan, bandingBulan, rekapUang, cariUang, kelompokHari, jumlahBersih, sisaSampah, HARI_SAMPAH } from './lib/aturan.js';
import { kecilkanFoto, alamatBlob, pasangFoto } from './lib/foto.js';
import { bacaTunda, tundaUang, selesaiTunda, tandaiMasalah, pakaiPunyaHp, lepasTunda, kosongkanTunda, tumpuk } from './lib/tunda.js';
import { tombolPasang, terpasang, simpanAplikasi } from './lib/pasang.js';
import { ambilFoto, simpanFoto, kosongkanFoto, rapikanFoto } from './lib/simpanfoto.js';
import { tanda } from './lib/tanda.js';
import { NAMA_ASLI, KATEGORI } from './konfigurasi.js';
import { tombolLonceng } from './standar/lonceng.js';
import { tombolBagikan } from './standar/bagikan.js';
import { tentang, dukungan, ajakDukung } from './standar/tentang.js';
const app = document.getElementById('app'), D = import.meta.env.BASE_URL, CAP = { draf: 'Draf', terbit: 'Tampil di katalog', sampah: 'Di Sampah' };
/* Mode contoh: ruang penjahit penuh data fiktif. Tidak membaca atau mengubah data asli di HP ini. */
const MODE_CONTOH = new URLSearchParams(location.search).has('contoh'), tersambung = () => MODE_CONTOH || tersambungGoogle();
const siapkanGudang = () => { if (MODE_CONTOH) return buatGudangContoh(); const g = buatGudang((keadaan, galat) => { if (g === gudang) laporKatalog(keadaan, galat); }); return g; };
let gudang, pesanKatalog; gudang = siapkanGudang();
let akun = MODE_CONTOH ? gudang.keadaan() : simpanan.ambil('ruang'), profil = akun?.profil, model = akun?.model, uang = akun?.uang ?? [], bulan = hariIni().slice(0, 7), kotor = false, alamatTerakhir = location.hash;
const lonceng = h('div', { class: 'alat' }, tombolBagikan(), tombolLonceng()), fotoLokal = new Map();
/* Salinan terakhir disimpan di HP supaya ruang penjahit langsung terbuka. */
function catat(k) { if (k) { akun = k; profil = k.profil; model = k.model; uang = tumpuk(k.uang, bacaTunda(k.akun.id)); } Object.assign(akun, { profil, model, uang, diambil: k ? Date.now() : akun.diambil }); if (!MODE_CONTOH) simpanan.simpan('ruang', akun); }
function lupakan() { putuskan(); gudang = siapkanGudang(); akun = profil = model = undefined; uang = []; fotoLokal.clear(); kosongkanFoto(); simpanan.hapus('ruang'); }
/* Dipanggil langsung dari ketukan. Setelah ini, data yang tampil pasti milik akun yang sedang masuk. */
async function sambung(mulaiBaru) {
  const lama = akun?.akun;
  if (!tersambung()) await masuk(lama?.email);
  if (gudang.siap() && !mulaiBaru) return void await susulkan().catch(() => {});
  let k;
  try { k = await gudang.buka(mulaiBaru); } catch (g) { gudang = siapkanGudang(); throw g; }
  if (lama && lama.id !== k.akun.id) {
    fotoLokal.clear(); await kosongkanFoto(); kotor = false; catat(k); location.hash = k.profil ? '#/model' : '#/profil'; gambar();
    throw new Galat('AKUN_LAIN', `Anda sekarang masuk sebagai ${k.akun.email}. Perubahan tadi tidak disimpan ke akun ini.`);
  }
  catat(k); rapikanFoto(new Set([...k.model.flatMap(m => m.foto.map(f => f.id)), ...(k.testimoni ?? []).map(t => t.foto?.id)]));
  await susulkan().catch(() => {});
}
const minta = (aksi, data) => gudang.jalankan(aksi, data);
/* Mengirim catatan uang yang menunggu di HP, sampai habis. Yang juga berubah di HP lain ditandai supaya penjahit yang memilih. */
let mengirim;
const susulkan = () => mengirim ??= kirimTunda().finally(() => { mengirim = undefined; });
async function kirimTunda() {
  const id = akun.akun.id, milik = gudang;
  for (let daftar; milik === gudang && (daftar = bacaTunda(id).filter(t => !t.masalah)).length;) {
    const hasil = await minta('uang.susulkan', { daftar });
    if (milik !== gudang) return;
    hasil.forEach((x, i) => x.uang ? selesaiTunda(id, daftar[i], x.uang) : tandaiMasalah(id, daftar[i].uang.id, { kode: x.galat.kode, pesan: x.galat.message, kini: x.kini }));
    uang = tumpuk(gudang.keadaan().uang, bacaTunda(id)); catat();
  }
}
const gambarBilaLuang = () => { if (!kotor && !document.querySelector('dialog')) gambar(); };
const luring = h('p', { class: 'luring', role: 'status' }, tanda('luring'), 'Tidak ada internet. Catatan uang tetap bisa disimpan di HP ini.');
const tandaiInternet = () => { luring.hidden = navigator.onLine; document.body.classList.toggle('tanpa-internet', !navigator.onLine); };
tandaiInternet(); addEventListener('offline', tandaiInternet);
addEventListener('online', () => { tandaiInternet(); muatPustaka().catch(() => {}); if (akun?.akun && tersambung()) sambung().then(gambarBilaLuang).catch(() => {}); });
/* Katalog diperbarui di belakang layar. Garis jelujur di atas bergerak selama prosesnya, dan ada tombol bila gagal. */
const jelujur = h('hr', { class: 'jelujur' }), gagalKatalog = h('section', { class: 'gagal-katalog', role: 'status', hidden: true });
function laporKatalog(keadaan, galat) {
  jelujur.classList.toggle('menjahit', keadaan === 'jalan'); gagalKatalog.hidden = keadaan !== 'gagal';
  if (keadaan === 'selesai' && pesanKatalog) { kabar(pesanKatalog); pesanKatalog = null; }
  if (keadaan !== 'gagal') return;
  if (pesanKatalog) kabar('Tersimpan di Google Drive Anda.');
  const g = kotakGalat(), t = h('button', { class: 'tombol tipis', type: 'button', onclick: () => kerjakan(t, 'Mencoba lagi...', g, () => gudang.selesaikan()) }, tanda('segarkan'), 'Coba lagi');
  isi(gagalKatalog, h('p', {}, `Data Anda sudah tersimpan, tetapi katalog pelanggan belum diperbarui. ${galat.message}`), t, g);
}
/* Dipanggil setelah menyimpan: pesan akhirnya muncul saat katalog benar-benar sudah berubah. */
function kabarSimpan(pesan) { if (gudang.sibuk()) { pesanKatalog = pesan; kabar(gagalKatalog.hidden ? 'Tersimpan. Katalog sedang diperbarui...' : 'Tersimpan di Google Drive Anda.'); } else kabar(pesan); }
/* Foto mulai diunggah begitu dipilih, jadi biasanya sudah selesai saat tombol simpan ditekan. */
const belumDipakai = new Set(), antreUnggah = buatAntrean(2);
function kirimFoto(id) {
  const l = fotoLokal.get(id);
  return l.janji ??= antreUnggah(() => minta('foto.unggah', { id, besar: l.besar, kecil: l.kecil, ulang: l.ulang })).then(({ b, k }) => ({ b, k }), e => { l.janji = undefined; l.ulang = true; throw e; });
}
function siapkanFoto(r) { const id = 'f-' + crypto.randomUUID(); fotoLokal.set(id, { ...r, baru: true }); belumDipakai.add(id); if (navigator.onLine && tersambung() && gudang.siap()) kirimFoto(id).catch(() => {}); return id; }
/* Menunggu semua foto selesai, lalu mengembalikan alamat berkasnya untuk disimpan bersama datanya. */
async function kumpulkanFoto(ids, tahap) {
  const baru = ids.filter(id => fotoLokal.get(id)?.baru), berkas = {}; let n = 0;
  if (baru.length) tahap(baru.length > 1 ? `Mengunggah foto 0 dari ${baru.length}...` : 'Mengunggah foto...');
  await Promise.all(baru.map(async id => { berkas[id] = await kirimFoto(id); n++; if (baru.length > 1) tahap(`Mengunggah foto ${n} dari ${baru.length}...`); }));
  return berkas;
}
const fotoTerpakai = berkas => Object.keys(berkas).forEach(id => { const l = fotoLokal.get(id); belumDipakai.delete(id); if (l) { delete l.baru; if (!MODE_CONTOH) simpanFoto(id, l.kecil); } });
/* Foto yang batal dipakai tidak dibiarkan tertinggal di Drive. */
function lepasFoto(id) { if (!belumDipakai.delete(id)) return; const l = fotoLokal.get(id); fotoLokal.delete(id); l?.janji?.then(f => minta('foto.batal', { id, ...f })).catch(() => {}); }
function buatAntrean(maks) {
  let jalan = 0; const tunggu = [], lanjut = () => { while (jalan < maks && tunggu.length) { jalan++; tunggu.shift()(); } };
  return kerja => new Promise((ya, tidak) => { tunggu.push(() => kerja().then(ya, tidak).finally(() => { jalan--; lanjut(); })); lanjut(); });
}
/* Menjalankan kerja dengan tombol terkunci; isian tidak hilang bila gagal. */
async function kerjakan(tombol, teks, tempatGalat, kerja) {
  const semua = [...(tombol.closest('form') ?? tombol.closest('dialog') ?? tombol.parentElement).querySelectorAll('button')], asal = [...tombol.childNodes];
  semua.forEach(b => { b.disabled = true; }); tombol.textContent = teks; tempatGalat.hidden = true;
  try { if (!navigator.onLine) throw new Galat('SAMBUNGAN', 'Sedang tidak ada internet. Coba lagi setelah tersambung.'); if (!tersambung() || !gudang.siap()) { tombol.textContent = 'Menyambungkan ke Google...'; await sambung(); tombol.textContent = teks; } return await kerja(t => { tombol.textContent = t; }); }
  catch (g) {
    if (g.kode === 'AKUN_LAIN') { document.querySelector('dialog')?.close(); return dialog('Akun berbeda', h('p', {}, g.message)); }
    tempatGalat.textContent = g.message; tempatGalat.hidden = false; tempatGalat.scrollIntoView({ block: 'center' });
    if (g.kode === 'HARUS_MASUK') tempatGalat.append(' ', h('button', { class: 'teks-tombol', type: 'button', onclick: () => kerjakan(tombol, teks, tempatGalat, kerja) }, 'Sambungkan dan lanjutkan'));
  } finally { semua.forEach(b => { b.disabled = false; }); tombol.replaceChildren(...asal); }
}
const kotakGalat = () => h('p', { class: 'pesan-galat', role: 'alert', hidden: true });
let nomor = 0;
function isian(label, sifat, bantuan) {
  const id = 'i' + ++nomor, { tag = 'input', nilai = '', opsi, ...s } = sifat, e = h(tag, { id, ...s }, opsi?.map(o => h('option', {}, o)));
  e.value = nilai;
  return { e, w: h('div', {}, h('label', { for: id }, label), e, bantuan && h('small', {}, bantuan)) };
}
/* ---------- Masuk ---------- */
const bingkaiMasuk = (...x) => isi(app, h('main', { class: 'sempit' }, h('a', { href: D }, h('img', { class: 'logo', src: D + 'jaitke-logo.svg', alt: NAMA_ASLI })), ...x));
function layarMasuk() {
  document.title = `Masuk · ${NAMA_ASLI}`;
  if (!siapDipakai()) return bingkaiMasuk(h('h1', {}, 'Sebentar lagi dibuka'), h('p', { class: 'jarak' }, 'Jaitke sedang disiapkan. Sambil menunggu, lihat dulu contoh katalognya.'), h('a', { class: 'tombol', href: D + 'katalog/?t=contoh' }, 'Lihat contoh katalog'));
  const g = kotakGalat(), t = h('button', { class: 'tombol-google', type: 'button' }, h('img', { src: D + 'google-g.svg', alt: '', width: 20, height: 20 }), h('span', {}, 'Masuk dengan Google')), tulisan = t.lastChild;
  const jalan = async mulaiBaru => {
    t.disabled = true; g.hidden = true; tulisan.textContent = 'Menunggu Google...';
    try { if (!tersambung()) await masuk(); tulisan.textContent = 'Menyiapkan ruang Anda...'; await sambung(mulaiBaru); if (!profil) location.hash = '#/profil'; gambar(); }
    catch (e) {
      t.disabled = false; tulisan.textContent = 'Masuk dengan Google'; g.textContent = e.message; g.hidden = false;
      if (e.kode === 'TERHAPUS') g.append(h('br'), h('a', { href: 'https://drive.google.com/drive/trash', target: '_blank', rel: 'noopener' }, 'Buka Sampah Drive'), ' · ', h('button', { class: 'teks-tombol', type: 'button', onclick: () => { if (confirm('Mulai dari kosong? Data lama tetap ada di Sampah Drive, tetapi tidak dipakai lagi, dan link katalog akan berganti.')) jalan(true); } }, 'Mulai dari kosong'));
    }
  };
  t.addEventListener('click', () => jalan());
  bingkaiMasuk(h('h1', {}, 'Ruang penjahit'), h('p', { class: 'jarak' }, 'Masuk dengan akun Google Anda. Tempat menyimpan foto dan data dibuat otomatis di Google Drive Anda.'), g, t,
    h('p', { class: 'jarak halus' }, 'Jaitke hanya bisa membuka berkas yang dibuatnya sendiri, bukan isi Drive Anda yang lain. ', h('a', { href: D + 'privasi/' }, 'Baca soal privasi')), h('p', {}, h('a', { class: 'berikon', href: D + 'panduan/' }, tanda('buku'), 'Lihat panduan bergambar')), h('p', {}, h('a', { class: 'berikon', href: D + 'kelola/?contoh=1' }, tanda('lihat'), 'Lihat contoh isinya tanpa masuk')));
}
/* ---------- Kerangka ---------- */
function gambar() {
  if (!model) return;
  const gulir = alamatTerakhir === location.hash ? scrollY : 0;
  kotor = false; alamatTerakhir = location.hash; kurang.clear(); [...belumDipakai].forEach(lepasFoto);
  const [, hal = 'model', id] = location.hash.split('/'), layar = { model: layarModel, ubah: () => layarUbah(id), sampah: layarSampah, ucapan: layarUcapan, jasa: layarJasa, uang: layarUang, riwayat: layarRiwayat, profil: layarProfil, rekap: layarRekap, lain: layarLain }[hal] ?? layarModel;
  document.title = `${namaTampil(profil)} · Ruang penjahit`;
  let apel = document.querySelector('meta[name=apple-mobile-web-app-title]');
  if (!apel) document.head.append(apel = h('meta', { name: 'apple-mobile-web-app-title' }));
  apel.content = namaTampil(profil);
  const nav = (ke, teks, aktif, gbr) => h('a', { href: '#/' + ke, 'aria-current': aktif.includes(hal) ? 'page' : undefined }, tanda(gbr), teks);
  isi(app, MODE_CONTOH && h('div', { class: 'pita-contoh' }, h('p', { class: 'lebar' }, h('span', {}, 'Contoh dengan data fiktif. Silakan dicoba, tidak ada yang tersimpan.'), h('a', { href: D + 'kelola/' }, 'Keluar dari contoh'))),
    h('header', { class: 'lebar atas' }, h('div', {}, h('h1', {}, namaTampil(profil)), namaTampil(profil) !== NAMA_ASLI && h('small', { class: 'didukung' }, 'didukung ', tulisanLogo())), lonceng), jelujur, luring, gagalKatalog,
    h('main', { class: 'lebar' }, layar()),
    h('nav', { class: 'nav', 'aria-label': 'Menu utama' }, nav('model', 'Model', ['model', 'ubah', 'sampah', 'ucapan', 'jasa', ''], 'baju'), nav('uang', 'Uang', ['uang', 'riwayat', 'rekap'], 'dompet'), nav('profil', 'Profil', ['profil'], 'toko'), nav('lain', 'Lainnya', ['lain'], 'lainnya')));
  scrollTo(0, hal === 'riwayat' ? gulir : 0);
}
addEventListener('hashchange', () => {
  if (location.hash === alamatTerakhir) return;
  if (kotor && !confirm('Perubahan belum disimpan. Tinggalkan halaman ini?')) return history.replaceState(null, '', alamatTerakhir || '#/model');
  gambar();
});
addEventListener('beforeunload', e => { if (kotor || gudang.sibuk()) e.preventDefault(); });
/* ---------- Foto milik penjahit ---------- */
/* Urutannya: salinan di HP, alamat umum bila modelnya terbit, lalu Drive. Yang belum bisa dimuat ditawarkan lewat satu tombol. */
const kurang = new Map();
function fotoSendiri(f, alt = '', terbit = false) {
  const img = h('img', { alt }), lokal = fotoLokal.get(f.id);
  if (lokal) img.src = alamatBlob(lokal.kecil); else isiFoto(img, f, terbit);
  return img;
}
async function isiFoto(img, f, terbit) {
  const milik = gudang, pasang = b => { if (milik !== gudang) return; fotoLokal.set(f.id, { kecil: b }); img.src = alamatBlob(b); };
  if (MODE_CONTOH) return pasangFoto(img, f.k, 480);
  const ada = await ambilFoto(f.id);
  if (ada) return pasang(ada);
  if (terbit) return pasangFoto(img, f.k, 480);
  try {
    if (!tersambung()) throw new Error('belum tersambung');
    if (!gudang.siap()) await sambung();
    const { berkas } = await antrean(() => minta('foto.ambil', { id: f.id }));
    pasang(berkas); if (milik === gudang) simpanFoto(f.id, berkas);
  } catch { kurang.set(img, f); tawarkanFoto(); }
}
function tawarkanFoto() {
  const m = app.querySelector('main');
  if (!m || m.querySelector('.muat-foto') || ![...kurang.keys()].some(i => i.isConnected)) return;
  const g = kotakGalat(), t = h('button', { class: 'tombol tipis', type: 'button', onclick: () => kerjakan(t, 'Memuat...', g, async () => {
    const daftar = [...kurang]; kurang.clear(); await Promise.all(daftar.map(([img, f]) => isiFoto(img, f)));
    if (kurang.size) throw new Galat('FOTO', 'Sebagian foto belum bisa dimuat. Periksa internet Anda, lalu coba lagi.'); w.remove();
  }) }, tanda('foto'), 'Muat foto'), w = h('section', { class: 'muat-foto' }, h('p', {}, 'Sebagian foto belum ada di HP ini.'), t, g);
  m.prepend(w);
}
const antrean = buatAntrean(4);
const gambarModel = m => m.foto[0] ? fotoSendiri(m.foto[0], '', m.status === 'terbit') : h('div', { class: 'bingkai' });
/* ---------- Daftar model ---------- */
const perbarui = m => { const i = model.findIndex(x => x.id === m.id); i < 0 ? model.push(m) : model[i] = m; catat(); };
const urut = () => [...model].sort((a, b) => b.dibuat.localeCompare(a.dibuat));
const tanggalPendek = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
function sisa(m) {
  const s = sisaSampah(m);
  return h('div', { class: 'sisa' }, h('strong', { class: s.sisa <= 3 ? 'segera' : '' }, s.sisa ? `Sisa ${s.sisa} hari` : 'Dihapus saat tersambung ke Google'), h('small', {}, `Dihapus ${tanggalPendek(s.dibuang)}`), s.sisa > 0 && h('small', {}, `Terhapus permanen ${tanggalPendek(s.habis)}`));
}
const baris = m => h('div', { class: 'baris' }, gambarModel(m), h('div', {}, h('h3', {}, m.nama), h('small', {}, `${m.kategori} · ${ongkos(m.ongkosMulai)}`), h('br'), m.status === 'sampah' ? sisa(m) : h('span', { class: `cap ${m.status}` }, CAP[m.status]), m.status !== 'sampah' && m.dipesan > 0 && h('span', { class: 'dipesan' }, bintang(), `Dipesan ${m.dipesan} kali`)), h('button', { class: 'teks-tombol', type: 'button', 'aria-label': `Atur ${m.nama}`, onclick: () => aturModel(m) }, 'Atur'));
function layarModel() {
  const d = urut().filter(m => m.status !== 'sampah'), nSampah = model.length - d.length, link = linkKatalog(akun.katalog), lihat = MODE_CONTOH ? D + 'katalog/?t=contoh' : link;
  return h('div', {}, h('section', { class: 'bagi' }, h('div', {}, h('h3', {}, 'Link katalog Anda'), h('small', {}, `${d.filter(m => m.status === 'terbit').length} model tampil`)), h('div', { class: 'deret' }, h('button', { class: 'tombol', type: 'button', onclick: () => bagikan({ title: namaTampil(profil), url: link }) }, tanda('bagikan'), 'Bagikan'), h('a', { href: lihat, target: '_blank', rel: 'noopener' }, 'Lihat'))),
    h('div', { class: 'pintu' }, h('a', { href: '#/jasa' }, tanda('gunting'), h('span', {}, 'Jasa kecil', h('small', {}, akun.jasa?.length ? `${akun.jasa.length} jasa` : 'Belum diisi'))), h('a', { href: '#/ucapan' }, tanda('ucapan'), h('span', {}, 'Kata pelanggan', h('small', {}, akun.testimoni?.length ? `${akun.testimoni.length} ucapan` : 'Belum diisi')))),
    h('div', { class: 'judul' }, h('h2', {}, 'Model'), h('div', { class: 'deret' }, h('a', { class: 'lonceng', href: '#/sampah', 'aria-label': nSampah ? `Sampah, ${nSampah} model` : 'Sampah, kosong', title: 'Sampah' }, tanda('sampah'), nSampah > 0 && h('span', { class: 'jumlah' }, String(nSampah))), h('a', { class: 'tombol tipis', href: '#/ubah/baru' }, tanda('tambah'), 'Tambah model'))),
    d.length ? d.map(baris) : h('p', {}, 'Belum ada model. Tambahkan jahitan pertama yang ingin Anda pamerkan. Baru mulai? ', h('a', { href: D + 'panduan/' }, 'Buka panduan bergambar'), '.'));
}
const layarSampah = () => { const d = urut().filter(m => m.status === 'sampah'); return h('div', {}, h('div', { class: 'judul' }, h('h2', {}, 'Sampah'), h('a', { href: '#/model' }, 'Kembali')), h('p', { class: 'jarak' }, `Model di sini dihapus permanen setelah ${HARI_SAMPAH} hari. Pulihkan sebelum itu jika masih diperlukan.`), d.length ? d.map(baris) : h('p', {}, 'Sampah kosong.')); };
function aturModel(m) {
  const g = kotakGalat(), aksi = (teks, nama, sesudah, gbr) => h('button', { class: 'tombol tipis penuh', type: 'button', onclick: e => kerjakan(e.currentTarget, 'Memproses...', g, async () => { const r = await minta(nama, { id: m.id }); perbarui(r.model); d.close(); gambar(); kabarSimpan(sesudah); }) }, tanda(gbr), teks);
  const d = dialog(m.nama, m.status === 'terbit' && h('button', { class: 'tombol penuh', type: 'button', onclick: () => { d.close(); bagikanModel(m); } }, tanda('bagikan'), 'Bagikan'),
    m.status !== 'sampah' && pesanan(m, g, () => d.close()),
    m.status !== 'sampah' && h('a', { class: 'tombol tipis penuh', href: '#/ubah/' + m.id, onclick: () => d.close() }, tanda('ubah'), 'Ubah'),
    m.status === 'draf' && aksi('Terbitkan', 'model.terbit', 'Model sudah tampil di katalog.', 'lihat'), m.status === 'terbit' && aksi('Tarik dari katalog', 'model.tarik', 'Model ditarik dari katalog.', 'sembunyi'),
    m.status === 'sampah' ? aksi('Pulihkan', 'model.pulihkan', 'Model kembali sebagai draf.', 'pulih') : aksi('Pindahkan ke Sampah', 'model.hapus', 'Model dipindahkan ke Sampah.', 'sampah'), g);
}
/* Jumlah pesanan diisi penjahit karena pesanannya berlangsung di WhatsApp. */
function pesanan(m, g, tutup) {
  let n = m.dipesan ?? 0; const angka = h('output', {}, String(n));
  const simpan = h('button', { class: 'tombol tipis', type: 'button', hidden: true, onclick: e => kerjakan(e.currentTarget, 'Menyimpan...', g, async () => { const r = await minta('model.pesanan', { id: m.id, dipesan: n }); perbarui(r.model); tutup(); gambar(); kabarSimpan('Jumlah pesanan sudah tampil di katalog.'); }) }, 'Simpan jumlah');
  const ubah = x => () => { n = Math.max(0, n + x); angka.textContent = n; simpan.hidden = n === (m.dipesan ?? 0); };
  return h('div', { class: 'pesanan' }, h('span', {}, bintang(), 'Sudah dipesan'), h('div', {}, h('button', { type: 'button', 'aria-label': 'Kurangi pesanan', onclick: ubah(-1) }, '−'), angka, h('button', { type: 'button', 'aria-label': 'Tambah pesanan', onclick: ubah(1) }, '+')), simpan, h('small', {}, 'Jumlahnya tampil di katalog, jadi isi sesuai pesanan yang benar-benar masuk.'));
}
async function bagikan(isiBagi) {
  try { if (navigator.share) return await navigator.share(isiBagi); } catch (e) { if (e.name === 'AbortError') return; }
  salin(isiBagi.url ?? isiBagi.text);
}
/* Foto model yang terbit bisa diambil tanpa izin Google, jadi tidak perlu menyambung dulu. */
const fotoBesar = async m => fotoLokal.get(m.foto[0].id)?.besar ?? (tersambung() && gudang.siap() ? (await minta('foto.ambil', { id: m.foto[0].id, besar: true })).berkas : await unduhFotoUmum(m.foto[0].b));
function promosikan(m) {
  let ukuran = 'status', warna = 'terang', giliran = 0, alamat;
  const g = kotakGalat(), pratinjau = h('img', { class: 'pratinjau-promosi', alt: `Gambar promosi ${m.nama}` }), aksi = h('div', { class: 'aksi-promosi' }), foto = fotoBesar(m);
  const saklar = (label, x, kini, pilih) => { const w = h('div', { class: 'cara', role: 'group', 'aria-label': label }, x.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === kini), onclick: e => { pilih(v); w.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); buat(); } }, t))); return w; };
  async function buat() {
    const n = ++giliran; g.hidden = true; isi(aksi, h('button', { class: 'tombol penuh', type: 'button', disabled: true }, 'Membuat gambar...'));
    try {
      const link = linkKatalog(akun.katalog, m.id), berkas = await gambarPromosi({ foto: await foto, model: m, profil, link, ukuran, warna });
      if (n !== giliran || !d.isConnected) return;
      URL.revokeObjectURL(alamat); pratinjau.src = alamat = URL.createObjectURL(berkas); pratinjau.className = `pratinjau-promosi ${ukuran}`;
      isi(aksi, ...tombolBerkas(() => berkas, 'gambar', `${m.nama} · ${ongkos(m.ongkosMulai)}\n${link}`), h('button', { class: 'teks-tombol', type: 'button', onclick: () => salin(link) }, 'Salin link model ini'));
    } catch (e) { if (n !== giliran) return; isi(aksi); g.textContent = e.message; g.hidden = false; }
  }
  const d = dialog('Gambar promosi', saklar('Ukuran', [['status', 'Status WA'], ['feed', 'Instagram']], ukuran, v => { ukuran = v; }), saklar('Warna', [['terang', 'Terang'], ['gelap', 'Gelap']], warna, v => { warna = v; }), pratinjau, g, aksi);
  d.addEventListener('close', () => URL.revokeObjectURL(alamat)); buat();
}
/* Foto disiapkan sebelum tombol ditekan karena menu berbagi harus dibuka langsung dari ketukan. */
function bagikanModel(m) {
  const link = linkKatalog(akun.katalog, m.id), teks = `${m.nama} · ${ongkos(m.ongkosMulai)}\n${link}`, t = h('button', { class: 'tombol tipis penuh', type: 'button', disabled: true }, 'Menyiapkan foto...');
  const d = dialog('Bagikan ' + m.nama, h('button', { class: 'tombol penuh', type: 'button', onclick: () => bagikan({ title: m.nama, text: `${m.nama} · ${ongkos(m.ongkosMulai)}`, url: link }) }, tanda('bagikan'), 'Bagikan link'), h('button', { class: 'tombol tipis penuh', type: 'button', onclick: () => { d.close(); promosikan(m); } }, tanda('gambar'), 'Buat gambar promosi'), t, h('small', {}, 'Foto cocok untuk status WA dan Instagram.'));
  (async () => {
    const isiFoto = await fotoBesar(m);
    const berkas = new File([isiFoto], 'model.jpg', { type: 'image/jpeg' }), bisa = navigator.canShare?.({ files: [berkas] });
    t.textContent = bisa ? 'Bagikan foto' : 'Simpan foto'; t.disabled = false;
    t.onclick = async () => {
      if (bisa) { try { await navigator.share({ files: [berkas], text: teks }); } catch { /* dibatalkan */ } return; }
      const a = h('a', { href: URL.createObjectURL(berkas), download: 'model-jahitan.jpg' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
  })().catch(e => { t.textContent = 'Foto belum bisa disiapkan'; t.title = e.message; });
}
/* ---------- Tambah dan ubah model ---------- */
function layarUbah(id) {
  const lama = id !== 'baru' && model.find(m => m.id === id);
  if (id !== 'baru' && !lama) return h('p', { style: 'margin-top:24px' }, 'Model tidak ditemukan. ', h('a', { href: '#/model' }, 'Kembali'));
  let dasar = lama ? lama.diubah : undefined;
  const idModel = lama ? lama.id : 'm-' + crypto.randomUUID(), foto = lama ? [...lama.foto] : [], g = kotakGalat();
  const kategori = [...new Set([...KATEGORI, ...model.map(m => m.kategori)])];
  const nama = isian('Nama model', { nilai: lama?.nama, maxlength: '80', placeholder: 'Misalnya: Gamis brokat' }), kat = isian('Kategori', { tag: 'select', opsi: kategori, nilai: lama?.kategori ?? 'Gamis' }), harga = isian('Ongkos mulai dari (Rp)', { inputmode: 'numeric', nilai: lama?.ongkosMulai ? lama.ongkosMulai.toLocaleString('id-ID') : '', placeholder: '150.000' }, 'Kosongkan jika ingin tertulis "Tanya harga".'), catatan = isian('Keterangan', { tag: 'textarea', rows: 4, maxlength: '600', nilai: lama?.catatan }, 'Misalnya kebutuhan kain atau pilihan kerah.');
  harga.e.addEventListener('input', () => { const a = harga.e.value.replace(/\D/g, '').slice(0, 9); harga.e.value = a ? Number(a).toLocaleString('id-ID') : ''; });
  const radio = (nilai, teks, cek) => h('label', {}, h('input', { type: 'radio', name: 'wajah', value: nilai, checked: !!cek }), teks);
  const wajah = h('fieldset', { class: 'pilihan' }, h('legend', {}, 'Apakah ada wajah orang di foto?'), radio('tidak', 'Tidak ada', lama && !lama.berwajah), radio('izin', 'Ada, dan orangnya sudah mengizinkan', lama?.berwajah && lama.izinWajah), radio('belum', 'Ada, tetapi belum izin', lama?.berwajah && !lama.izinWajah));
  const kisi = h('div', { class: 'foto-form' }), pilihFoto = h('input', { type: 'file', accept: 'image/*', multiple: true, onchange: tambah });
  function susun() {
    isi(kisi, foto.map((f, i) => h('div', {}, fotoSendiri(f, `Foto ${i + 1}`), h('button', { type: 'button', 'aria-label': `Hapus foto ${i + 1}`, onclick: () => { foto.splice(foto.indexOf(f), 1); lepasFoto(f.id); kotor = true; susun(); } }, '×'))), foto.length < 5 && h('label', { class: 'tambah-foto' }, tanda('foto'), foto.length ? 'Tambah foto' : 'Pilih foto', pilihFoto));
  }
  async function tambah() {
    const berkas = [...pilihFoto.files].slice(0, 5 - foto.length); pilihFoto.value = ''; g.hidden = true;
    for (const b of berkas) {
      try { foto.push({ id: siapkanFoto(await kecilkanFoto(b)) }); kotor = true; susun(); }
      catch (e) { g.textContent = e.message; g.hidden = false; }
    }
  }
  const simpan = terbit => e => { e.preventDefault(); kerjakan(e.currentTarget, 'Menyimpan...', g, async tahap => {
    const w = form.querySelector('[name=wajah]:checked')?.value;
    if (nama.e.value.trim().length < 2) throw new Error('Isi nama model dulu.');
    if (terbit && !foto.length) throw new Error('Tambahkan minimal satu foto sebelum menerbitkan.');
    if (terbit && !w) throw new Error('Jawab dulu pertanyaan tentang wajah di foto.');
    if (terbit && w === 'belum') throw new Error('Minta izin orang di foto dulu, atau ganti fotonya. Anda tetap bisa menyimpannya sebagai draf.');
    const berkas = await kumpulkanFoto(foto.map(f => f.id), tahap);
    tahap('Menyimpan...');
    const r = await minta('model.simpan', { berkas, terbit, model: { id: idModel, nama: nama.e.value, kategori: kat.e.value, ongkosMulai: Number(harga.e.value.replace(/\D/g, '')) || null, catatan: catatan.e.value, foto: foto.map(f => f.id), berwajah: w !== 'tidak', izinWajah: w === 'izin' }, dasar });
    dasar = r.model.diubah; fotoTerpakai(berkas);
    perbarui(r.model);
    kotor = false; location.hash = '#/model'; kabarSimpan(r.model.status === 'terbit' ? 'Model sudah tampil di katalog.' : 'Draf tersimpan.');
  }); };
  const sudahTerbit = lama?.status === 'terbit';
  const form = h('form', { class: 'isian', novalidate: true, oninput: () => { kotor = true; }, onsubmit: e => e.preventDefault() }, h('div', {}, h('span', { class: 'label' }, 'Foto'), kisi, h('small', {}, 'Paling banyak 5. Data lokasi di foto dihapus otomatis.')), nama.w, kat.w, harga.w, catatan.w, wajah, g,
    h('button', { class: 'tombol penuh', type: 'button', onclick: simpan(true) }, sudahTerbit ? 'Simpan perubahan' : 'Terbitkan'), !sudahTerbit && h('button', { class: 'tombol tipis penuh', type: 'button', onclick: simpan(false) }, 'Simpan sebagai draf'));
  susun();
  return h('div', {}, h('div', { class: 'judul' }, h('h2', {}, lama ? 'Ubah model' : 'Model baru'), h('a', { href: '#/model' }, 'Batal')), form);
}
/* ---------- Uang ---------- */
const namaBulan = b => new Date(b + '-15T12:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), namaTanggal = t => new Date(t + 'T12:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const uangTeks = n => (n < 0 ? '\u2212' : '') + rupiah(Math.abs(n));
const singkat = n => { const a = Math.abs(n), t = a >= 1e6 ? [a / 1e6, ' jt'] : a >= 1e3 ? [a / 1e3, ' rb'] : [a, '']; return (n < 0 ? '\u2212' : '') + t[0].toLocaleString('id-ID', { maximumFractionDigits: t[0] < 10 ? 1 : 0 }) + t[1]; };
/* Enam bulan uang bersih. Setiap batang adalah tombol untuk membuka bulan itu. */
function batang(data, terpilih, pilih) {
  const atas = Math.max(0, ...data.map(d => d.n)), bawah = Math.min(0, ...data.map(d => d.n)), rentang = atas - bawah || 1, T = 112, nol = atas / rentang * T;
  return h('div', { class: data.length > 6 ? 'batang rapat' : 'batang', style: `grid-template-columns:repeat(${data.length},1fr)`, role: 'group', 'aria-label': 'Grafik uang bersih per bulan' }, data.map(({ b, n }) => {
    const t = n ? Math.max(3, Math.abs(n) / rentang * T) : 0, aktif = b === terpilih;
    return h('button', { type: 'button', 'aria-pressed': terpilih && String(aktif), 'aria-label': `${namaBulan(b)}: ${uangTeks(n)}`, title: `${namaBulan(b)}: ${uangTeks(n)}`, onclick: () => pilih(b) },
      h('span', { class: 'bidang', style: `height:${T + 36}px` }, h('i', { class: 'nol', style: `top:${nol + 18}px` }), h('i', { class: n < 0 ? 'isi minus' : 'isi', style: `top:${(n < 0 ? nol : nol - t) + 18}px;height:${t}px` }), aktif && n !== 0 && h('b', { style: `top:${n < 0 ? nol + t + 18 : nol - t}px` }, singkat(n))),
      new Date(b + '-15T12:00:00').toLocaleDateString('id-ID', { month: 'short' }));
  }));
}
function grafik(pilih) {
  const kini = hariIni().slice(0, 7), data = Array.from({ length: 6 }, (_, i) => geserBulan(kini, i - 5)).map(b => ({ b, n: ringkasUang(uang, b).bersih })), x = bandingBulan(uang, kini);
  const nama = b => namaBulan(b).split(' ')[0], arah = x.selisih > 0 ? 'naik' : x.selisih < 0 ? 'turun' : 'sama';
  const kalimat = !x.ada ? `Belum ada catatan ${nama(x.lalu)} untuk dibandingkan.` : `${{ naik: '▲ Naik', turun: '▼ Turun', sama: 'Sama' }[arah]}${x.selisih ? ' ' + rupiah(Math.abs(x.selisih)) : ''} dibanding ${nama(x.lalu)}${x.berjalan ? ` sampai tanggal ${Number(hariIni().slice(8))}` : ''}.`;
  return h('section', { class: 'grafik' }, h('h3', {}, 'Uang bersih 6 bulan'), h('p', { class: x.ada ? arah : '' }, kalimat),
    batang(data, kini, pilih));
}
const daftarTunda = () => new Map(bacaTunda(akun.akun.id).map(t => [t.uang.id, t]));
function barisUang(u, menunggu, waktu) {
  const t = menunggu.get(u.id);
  return h('button', { class: 'baris-uang', type: 'button', onclick: () => t?.masalah ? pilihVersi(t) : formUang(u) }, h('i', { class: `bulat ${u.jenis}` }, tanda(u.jenis)), h('span', {}, u.ket || (u.jenis === 'masuk' ? 'Uang masuk' : 'Uang keluar'), waktu && h('small', {}, waktu), t && h('small', {}, t.masalah ? 'Perlu diperiksa' : 'Belum terkirim')), h('b', { class: u.jenis }, (u.jenis === 'masuk' ? '+' : '\u2212') + rupiah(u.jumlah)));
}
const pilihBulan = geser => h('div', { class: 'bulan' }, h('button', { type: 'button', 'aria-label': 'Bulan sebelumnya', onclick: () => geser(-1) }, '‹'), h('h2', { 'aria-live': 'polite' }, namaBulan(bulan)), h('button', { type: 'button', 'aria-label': 'Bulan berikutnya', disabled: bulan >= hariIni().slice(0, 7), onclick: () => geser(1) }, '›'));
const hariDekat = t => { const k = new Date(); k.setDate(k.getDate() - 1); const kemarin = `${k.getFullYear()}-${String(k.getMonth() + 1).padStart(2, '0')}-${String(k.getDate()).padStart(2, '0')}`; return t === hariIni() ? 'Hari ini' : t === kemarin ? 'Kemarin' : namaTanggal(t); };
/* Halaman Uang sengaja pendek: tiga catatan yang paling baru dicatat. Selebihnya ada di Riwayat. */
const TERAKHIR = 3;
function layarUang() {
  const w = h('div', {}), kini = hariIni().slice(0, 7);
  const susun = () => {
    const menunggu = daftarTunda(), r = ringkasUang(uang, bulan), terakhir = [...r.isi].sort((a, b) => b.dibuat.localeCompare(a.dibuat)).slice(0, TERAKHIR);
    isi(w, kotakTunda(), pilihBulan(n => { bulan = geserBulan(bulan, n); susun(); }),
      h('section', { class: 'ringkas' }, h('small', {}, 'Uang bersih'), h('strong', {}, uangTeks(r.bersih)), h('div', {}, h('span', {}, h('small', {}, 'Masuk'), rupiah(r.masuk)), h('span', {}, h('small', {}, 'Keluar'), rupiah(r.keluar)))),
      h('div', { class: 'dua' }, h('button', { class: 'tombol', type: 'button', onclick: () => formUang({ jenis: 'masuk' }) }, tanda('masuk'), 'Uang masuk'), h('button', { class: 'tombol tipis', type: 'button', onclick: () => formUang({ jenis: 'keluar' }) }, tanda('keluar'), 'Uang keluar')),
      terakhir.length ? h('section', { class: 'hari' }, h('h3', {}, 'Catatan terakhir'), terakhir.map(u => barisUang(u, menunggu, hariDekat(u.tanggal)))) : h('p', { class: 'jarak' }, bulan === kini ? 'Belum ada catatan bulan ini. Tekan "Uang masuk" setiap kali menerima bayaran jahitan.' : 'Tidak ada catatan di bulan ini.'),
      uang.length > 0 && h('a', { class: 'tombol tipis penuh ke-riwayat', href: '#/riwayat', onclick: () => { Object.assign(riwayat, { cari: '', saring: '', buka: new Map() }); } }, r.isi.length > TERAKHIR ? `Lihat semua (${r.isi.length})` : 'Buka riwayat'),
      h('a', { class: 'ke-rekap', href: '#/rekap' }, tanda('rekap'), h('span', {}, 'Grafik 6 bulan dan rekap'), h('i', { 'aria-hidden': 'true' }, '›')),
      h('p', { class: 'jarak halus' }, 'Hanya Anda yang bisa melihat catatan ini. Salinannya ada di Google Sheet di folder Jaitke.'));
  };
  susun(); return w;
}
/* ---------- Riwayat ---------- */
/* Diingat selama aplikasi terbuka, supaya pencarian dan hari yang dibuka tidak hilang setelah mengubah satu catatan. */
const riwayat = { cari: '', saring: '', buka: new Map() }, MAKS_CARI = 100;
function layarRiwayat() {
  const w = h('div', {}), atas = h('div', {}), hasil = h('div', {}), jumlahHasil = h('p', { class: 'halus', 'aria-live': 'polite' });
  const cari = h('input', { type: 'search', 'aria-label': 'Cari catatan', placeholder: 'Cari nama atau keterangan', autocomplete: 'off', oninput: () => { riwayat.cari = cari.value; susun(); } }); cari.value = riwayat.cari;
  const saring = h('div', { class: 'cara', role: 'group', 'aria-label': 'Saring catatan' }, [['', 'Semua'], ['masuk', 'Masuk'], ['keluar', 'Keluar']].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(riwayat.saring === v), onclick: e => { riwayat.saring = v; saring.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); susun(); } }, t)));
  function susun() {
    const menunggu = daftarTunda(), semua = cariUang(uang, { cari: riwayat.cari, jenis: riwayat.saring, bulan }), mencari = riwayat.cari.trim() !== '', tampil = mencari ? semua.slice(0, MAKS_CARI) : semua, hari = kelompokHari(tampil), dihapus = uang.filter(u => u.dihapus && u.tanggal.startsWith(bulan));
    isi(atas, mencari ? null : pilihBulan(n => { bulan = geserBulan(bulan, n); riwayat.buka.clear(); susun(); }));
    jumlahHasil.hidden = !mencari;
    jumlahHasil.textContent = !mencari ? '' : !semua.length ? 'Tidak ada catatan yang cocok.' : `${semua.length} catatan dari semua bulan, bersih ${uangTeks(jumlahBersih(semua))}.${semua.length > MAKS_CARI ? ` Yang tampil ${MAKS_CARI} terbaru.` : ''}`;
    isi(hasil, hari.map(({ tanggal, isi: x, bersih }, i) => {
      const terbuka = riwayat.buka.get(tanggal) ?? (mencari || i === 0);
      return h('details', { class: 'lipat', open: terbuka, ontoggle: e => { if (e.currentTarget.open !== terbuka || riwayat.buka.has(tanggal)) riwayat.buka.set(tanggal, e.currentTarget.open); } },
        h('summary', {}, h('span', {}, mencari ? tanggalPendek(tanggal + 'T12:00:00') : hariDekat(tanggal), h('small', {}, `${x.length} catatan`)), h('b', { class: bersih < 0 ? 'keluar' : 'masuk' }, uangTeks(bersih))), x.map(u => barisUang(u, menunggu)));
    }), !mencari && !hari.length && h('p', { class: 'jarak' }, riwayat.saring ? `Tidak ada uang ${riwayat.saring} di bulan ini.` : 'Tidak ada catatan di bulan ini.'),
      !mencari && dihapus.length > 0 && h('details', { class: 'dihapus' }, h('summary', {}, `${dihapus.length} catatan dihapus`), dihapus.map(u => barisUang(u, menunggu, namaTanggal(u.tanggal)))));
  }
  isi(w, h('div', { class: 'judul' }, h('h2', {}, 'Riwayat uang'), h('a', { href: '#/uang' }, 'Kembali')), kotakTunda(), h('div', { class: 'isian cari' }, cari), saring, atas, jumlahHasil, hasil);
  susun(); return w;
}
function kotakTunda() {
  const daftar = bacaTunda(akun.akun.id), masalah = daftar.filter(t => t.masalah), n = daftar.length - masalah.length;
  if (!daftar.length) return null;
  const g = kotakGalat(), t = h('button', { class: 'tombol tipis kirim', type: 'button', onclick: () => kerjakan(t, 'Mengirim...', g, async () => { await susulkan(); gambar(); kabar('Catatan sudah terkirim.'); }) }, tanda('segarkan'), 'Kirim sekarang');
  return h('section', { class: 'tunda' }, n > 0 && [h('p', {}, `${n} catatan tersimpan di HP ini dan belum terkirim ke Google.`), t], masalah.map(m => [h('p', {}, `"${m.uang.ket || rupiah(m.uang.jumlah)}" perlu diperiksa.`), h('button', { class: 'tombol tipis', type: 'button', onclick: () => pilihVersi(m) }, 'Periksa')]).flat(), g);
}
/* Catatan yang sama diubah di dua HP. Penjahit memilih, supaya tidak ada yang tertimpa diam-diam. */
function pilihVersi(t) {
  const id = akun.akun.id, g = kotakGalat(), { kini, kode, pesan } = t.masalah, bentrok = kode === 'BENTROK';
  const isiCatatan = u => `${u.jenis === 'masuk' ? 'Masuk' : 'Keluar'} ${rupiah(u.jumlah)}${u.ket ? ` · ${u.ket}` : ''} · ${namaTanggal(u.tanggal)}${u.dihapus ? ' (dihapus)' : ''}`;
  const selesai = teks => { d.close(); gambar(); kabar(teks); };
  const d = dialog(bentrok ? 'Pilih catatan yang benar' : 'Catatan belum bisa dikirim', h('p', {}, bentrok ? 'Catatan ini juga diubah dari perangkat lain.' : pesan),
    h('h3', {}, 'Di HP ini'), h('p', {}, isiCatatan(t.uang)), bentrok && h('button', { class: 'tombol penuh', type: 'button', onclick: e => kerjakan(e.currentTarget, 'Menyimpan...', g, async () => { pakaiPunyaHp(id, t.uang.id); await susulkan(); selesai('Catatan dari HP ini dipakai.'); }) }, 'Pakai yang di HP ini'),
    kini && [h('h3', {}, 'Di Google'), h('p', {}, isiCatatan(kini))], h('button', { class: 'tombol tipis penuh', type: 'button', onclick: () => { lepasTunda(id, t.uang.id); uang = kini ? tumpuk(uang, [{ uang: kini }]) : uang.filter(u => u.id !== t.uang.id); catat(); selesai(kini ? 'Catatan di Google dipakai.' : 'Catatan dibuang.'); } }, kini ? 'Pakai yang di Google' : 'Buang catatan ini'), g);
}
/* ---------- Rekap ---------- */
const rekap = { cara: 'enam', tahun: Number(hariIni().slice(0, 4)), dari: geserBulan(hariIni().slice(0, 7), -2) + '-01', sampai: hariIni() };
function layarRekap() {
  const w = h('div', {}), hasil = h('div', {}), bukaBulan = b => { bulan = b; location.hash = '#/uang'; };
  const hitung = () => {
    const [dari, sampai] = rekap.cara === 'enam' ? [geserBulan(hariIni().slice(0, 7), -5) + '-01', hariIni()] : rekap.cara === 'tahun' ? [`${rekap.tahun}-01-01`, `${rekap.tahun}-12-31`] : [rekap.dari, rekap.sampai];
    if (!dari || !sampai || dari > sampai) return isi(hasil, h('p', { class: 'pesan-galat', role: 'alert' }, dari && sampai ? 'Tanggal awal harus sebelum tanggal akhir.' : 'Isi kedua tanggalnya dulu.'));
    const r = rekapUang(uang, dari, sampai), kini = hariIni().slice(0, 7), data = r.bulan.filter(x => x.b <= kini), ada = data.filter(x => x.ada);
    isi(hasil, h('section', { class: 'ringkas' }, h('small', {}, 'Uang bersih'), h('strong', {}, uangTeks(r.bersih)), h('div', {}, h('span', {}, h('small', {}, 'Masuk'), rupiah(r.masuk)), h('span', {}, h('small', {}, 'Keluar'), rupiah(r.keluar)))),
      !ada.length ? h('p', { class: 'jarak' }, 'Tidak ada catatan di waktu ini.') : [rekap.cara === 'enam' ? grafik(bukaBulan) : data.length > 1 && data.length <= 12 && h('section', { class: 'grafik' }, h('h3', {}, 'Uang bersih per bulan'), batang(data.map(x => ({ b: x.b, n: x.bersih })), null, bukaBulan)),
        h('section', { class: 'hari' }, h('h3', {}, 'Rincian per bulan'), ada.reverse().map(x => h('button', { class: 'baris-uang', type: 'button', onclick: () => bukaBulan(x.b) }, h('span', {}, namaBulan(x.b), h('small', {}, `Masuk ${rupiah(x.masuk)} · Keluar ${rupiah(x.keluar)}`)), h('b', { class: x.bersih < 0 ? 'keluar' : 'masuk' }, uangTeks(x.bersih))))), h('p', { class: 'jarak' }, h('button', { class: 'tombol tipis penuh', type: 'button', onclick: () => unduhRekap(r, dari, sampai) }, tanda('dokumen'), 'Buat PDF rekap'))]);
  };
  const susun = () => {
    const cara = (v, t) => h('button', { type: 'button', 'aria-pressed': String(rekap.cara === v), onclick: () => { rekap.cara = v; susun(); } }, t), tahunIni = Number(hariIni().slice(0, 4)), geser = n => () => { rekap.tahun += n; susun(); };
    const tgl = (label, k) => isian(label, { type: 'date', max: hariIni(), nilai: rekap[k], onchange: e => { rekap[k] = e.target.value; hitung(); } }).w;
    isi(w, h('div', { class: 'judul' }, h('h2', {}, 'Rekap uang'), h('a', { href: '#/uang' }, 'Kembali')), h('div', { class: 'cara', role: 'group', 'aria-label': 'Waktu rekap' }, cara('enam', '6 bulan'), cara('tahun', 'Setahun'), cara('tanggal', 'Pilih tanggal')),
      rekap.cara === 'enam' ? null : rekap.cara === 'tahun' ? h('div', { class: 'bulan' }, h('button', { type: 'button', 'aria-label': 'Tahun sebelumnya', disabled: rekap.tahun <= 2000, onclick: geser(-1) }, '‹'), h('h2', { 'aria-live': 'polite' }, String(rekap.tahun)), h('button', { type: 'button', 'aria-label': 'Tahun berikutnya', disabled: rekap.tahun >= tahunIni, onclick: geser(1) }, '›'))
        : h('div', { class: 'isian dua' }, tgl('Dari tanggal', 'dari'), tgl('Sampai tanggal', 'sampai')), hasil);
    hitung();
  };
  susun(); return w;
}
function unduhRekap(rekapan, dari, sampai) {
  const setahun = rekap.cara === 'tahun', hari = t => tanggalPendek(t + 'T12:00:00'), catatan = uang.filter(u => !u.dihapus && u.tanggal >= dari && u.tanggal <= sampai).sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.dibuat.localeCompare(b.dibuat));
  const isiPdf = pdfRekap({ nama: profil?.nama ?? NAMA_ASLI, waktu: setahun ? `Tahun ${rekap.tahun}` : `${hari(dari)} sampai ${hari(sampai)}`, dibuat: hari(hariIni()), rekap: rekapan, catatan, namaBulan, tanggal: hari });
  const berkas = new File([isiPdf], `rekap-uang-${setahun ? rekap.tahun : `${dari}-sampai-${sampai}`}.pdf`, { type: 'application/pdf' });
  dialog('PDF rekap sudah jadi', h('p', {}, `${setahun ? `Tahun ${rekap.tahun}` : `${hari(dari)} sampai ${hari(sampai)}`}, ${catatan.length} catatan.`), ...tombolBerkas(() => berkas, 'PDF').filter(Boolean), h('small', {}, 'Isinya catatan uang Anda. Kirim hanya kepada orang yang perlu melihatnya.'));
}
function formUang(u) {
  const baru = !u.id, id = u.id ?? 'u-' + crypto.randomUUID(), g = kotakGalat();
  const jumlah = isian('Jumlah (Rp)', { inputmode: 'numeric', autocomplete: 'off', class: 'besar', placeholder: '150.000', nilai: u.jumlah ? u.jumlah.toLocaleString('id-ID') : '' }), ket = isian('Keterangan (boleh kosong)', { maxlength: '100', nilai: u.ket, placeholder: u.jenis === 'keluar' ? 'Misalnya: benang dan resleting' : 'Misalnya: gamis Bu Ani' }), tgl = isian('Tanggal', { type: 'date', max: hariIni(), nilai: u.tanggal ?? hariIni() });
  jumlah.e.addEventListener('input', () => { const a = jumlah.e.value.replace(/\D/g, '').slice(0, 9); jumlah.e.value = a ? Number(a).toLocaleString('id-ID') : ''; });
  /* Catatan masuk ke HP dulu, baru dikirim. Jadi tidak hilang walau internet putus atau jendela Google ditutup. */
  let sibuk = false;
  const kirim = async (tombol, dihapus, pesan) => {
    if (sibuk) return;
    const pemilik = akun.akun.id; let r;
    try {
      const isiUang = dihapus === undefined ? { jumlah: Number(jumlah.e.value.replace(/\D/g, '')) || null, ket: ket.e.value, tanggal: tgl.e.value, dihapus: false } : { jumlah: u.jumlah, ket: u.ket, tanggal: u.tanggal, dihapus };
      if (!isiUang.jumlah) throw new Error('Isi jumlah uangnya dulu.');
      r = tundaUang(pemilik, uang, { id, jenis: u.jenis, ...isiUang }, u.diubah);
    } catch (e) { g.textContent = e.message; g.hidden = false; return; }
    sibuk = true; g.hidden = true; tombol.textContent = 'Menyimpan...'; d.querySelectorAll('button').forEach(b => { b.disabled = true; });
    uang = tumpuk(uang, bacaTunda(pemilik)); catat();
    try { if (navigator.onLine) { if (!tersambung() || !gudang.siap()) await sambung(); await susulkan(); } }
    catch (e) { if (e.kode === 'AKUN_LAIN') { d.close(); return dialog('Akun berbeda', h('p', {}, `Anda sekarang masuk sebagai ${akun.akun.email}. Catatan tadi disimpan di HP ini dan dikirim saat Anda masuk lagi dengan akun sebelumnya.`)); } }
    const sisa = bacaTunda(pemilik).find(t => t.uang.id === id);
    bulan = r.tanggal.slice(0, 7); d.close(); gambar();
    if (sisa?.masalah) return pilihVersi(sisa);
    kabar(sisa ? 'Tersimpan di HP. Dikirim setelah tersambung ke Google.' : pesan);
    if (baru && !MODE_CONTOH && r.jenis === 'masuk') ajakDukung(uang.filter(x => x.jenis === 'masuk' && !x.dihapus).length);
  };
  const t = h('button', { class: 'tombol penuh' }, 'Simpan'), judul = u.jenis === 'masuk' ? 'Uang masuk' : 'Uang keluar';
  const d = u.dihapus ? dialog('Catatan dihapus', h('p', {}, `${judul} ${rupiah(u.jumlah)}${u.ket ? ` · ${u.ket}` : ''}`), g, h('button', { class: 'tombol penuh', type: 'button', onclick: e => kirim(e.currentTarget, false, 'Catatan dipulihkan.') }, tanda('pulih'), 'Pulihkan'))
    : dialog(baru ? judul : `Ubah ${judul.toLowerCase()}`, h('form', { class: 'isian', novalidate: true, onsubmit: e => { e.preventDefault(); kirim(t, undefined, 'Tercatat.'); } }, jumlah.w, ket.w, tgl.w, g, t, !baru && h('button', { class: 'teks-tombol', type: 'button', onclick: e => kirim(e.currentTarget, true, 'Catatan dihapus. Bisa dipulihkan di bagian bawah.') }, 'Hapus catatan')));
  if (baru) jumlah.e.focus();
}
/* ---------- Profil ---------- */
function layarProfil() {
  const p = profil ?? {}, g = kotakGalat(), pertama = !profil;
  const nama = isian('Nama usaha', { nilai: p.nama, maxlength: '60', placeholder: 'Misalnya: Jahit Bu Siti' }), tampil = isian('Nama aplikasi Anda', { nilai: p.namaTampilan, maxlength: '30' }, `Muncul sebagai judul katalog dan ruang penjahit. Jika kosong, tertulis ${NAMA_ASLI}.`), daerah = isian('Daerah', { nilai: p.daerah, maxlength: '60', placeholder: 'Desa atau kecamatan' }, 'Cukup desa atau kecamatan. Alamat lengkap bisa diberikan lewat WhatsApp.'), wa = isian('Nomor WhatsApp', { type: 'tel', nilai: p.wa ? '0' + p.wa.slice(2) : '', placeholder: '0812...' }, 'Nomor ini terlihat oleh pelanggan.'), lama = isian('Perkiraan lama pengerjaan (hari)', { inputmode: 'numeric', nilai: p.lamaHari ?? '', maxlength: '3' }), ket = isian('Tentang jasa Anda', { tag: 'textarea', rows: 4, nilai: p.tentang, maxlength: '400' });
  const radio = (v, t) => h('label', {}, h('input', { type: 'radio', name: 'status', value: v, checked: (p.status ?? 'buka') === v }), t);
  const contohNama = h('span', {}), pratinjau = h('div', { class: 'pratinjau-nama', 'aria-live': 'polite' }, contohNama, h('br'), h('small', { class: 'didukung' }, 'didukung ', tulisanLogo())), segarkan = () => { contohNama.textContent = namaTampil({ namaTampilan: tampil.e.value }); };
  let disentuh = !pertama;
  tampil.e.addEventListener('input', () => { disentuh = true; segarkan(); });
  nama.e.addEventListener('input', () => { if (!disentuh) { tampil.e.value = nama.e.value.slice(0, 30); segarkan(); } });
  tampil.w.append(pratinjau); segarkan();
  const t = h('button', { class: 'tombol penuh' }, 'Simpan profil');
  const form = h('form', { class: 'isian', novalidate: true, oninput: () => { kotor = true; }, onsubmit: e => { e.preventDefault(); kerjakan(t, 'Menyimpan...', g, async () => {
    const nomorWa = rapikanWa(wa.e.value);
    if (nama.e.value.trim().length < 2) throw new Error('Isi nama usaha dulu.');
    if (!nomorWa) throw new Error('Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.');
    const r = await minta('profil.simpan', { profil: { nama: nama.e.value, namaTampilan: tampil.e.value, daerah: daerah.e.value, wa: nomorWa, lamaHari: lama.e.value.replace(/\D/g, '') || null, tentang: ket.e.value, status: form.querySelector('[name=status]:checked').value } });
    profil = r.profil; catat(); kotor = false; if (pertama) location.hash = '#/model'; else gambar();
    kabarSimpan('Profil tersimpan dan tampil di katalog.');
  }); } }, nama.w, tampil.w, daerah.w, wa.w, h('fieldset', { class: 'pilihan' }, h('legend', {}, 'Status'), radio('buka', 'Menerima jahitan'), radio('penuh', 'Antrean penuh')), lama.w, ket.w, g, t);
  return h('div', {}, h('div', { class: 'judul' }, h('h2', {}, pertama ? 'Kenalkan usaha Anda' : 'Profil usaha')), form);
}
/* ---------- Jasa kecil ---------- */
const SARAN_JASA = ['Menambal bagian sobek', 'Memotong celana', 'Mengganti resleting', 'Mengecilkan baju', 'Memasang kancing', 'Mengganti karet pinggang'];
function layarJasa() {
  const d = akun.jasa ?? [];
  return h('div', {}, h('div', { class: 'judul' }, h('h2', {}, 'Jasa kecil'), h('button', { class: 'tombol tipis', type: 'button', onclick: () => formJasa() }, tanda('tambah'), 'Tambah')),
    h('p', { class: 'jarak' }, 'Tulis pekerjaan ringan yang ongkosnya sudah pasti, seperti menambal bagian sobek. Untuk pesanan khusus, katalog menampilkan tombol bertanya lewat WhatsApp.'),
    d.map(j => h('button', { class: 'baris-jasa', type: 'button', onclick: () => formJasa(j) }, ...isiJasa(j))), !d.length && h('div', { class: 'saran' }, h('h3', {}, 'Mulai dari yang sering diminta'), h('div', {}, SARAN_JASA.map(n => h('button', { type: 'button', onclick: () => formJasa({ nama: n }) }, n)))),
    h('p', { class: 'jarak' }, h('a', { href: '#/model' }, 'Kembali ke Model')));
}
function formJasa(j) {
  const baru = !j?.id, id = j?.id ?? 'j-' + crypto.randomUUID(), g = kotakGalat(), ada = new Set((akun.jasa ?? []).map(x => x.nama.toLowerCase()));
  const nama = isian('Nama jasa', { maxlength: '60', nilai: j?.nama, placeholder: 'Misalnya: Menambal bagian sobek' }), harga = isian('Ongkos (Rp)', { inputmode: 'numeric', nilai: j?.ongkos ? j.ongkos.toLocaleString('id-ID') : '', placeholder: '10.000' }, 'Kosongkan jika ingin tertulis "Tanya harga".'), ket = isian('Keterangan (boleh kosong)', { maxlength: '120', nilai: j?.ket, placeholder: 'Misalnya: bisa ditunggu' });
  harga.e.addEventListener('input', () => { const a = harga.e.value.replace(/\D/g, '').slice(0, 9); harga.e.value = a ? Number(a).toLocaleString('id-ID') : ''; });
  const radio = (v, t, cek) => h('label', {}, h('input', { type: 'radio', name: 'pas', value: v, checked: cek }), t), pas = h('fieldset', { class: 'pilihan' }, h('legend', {}, 'Ongkosnya'), radio('mulai', 'Mulai dari, bisa bertambah', !j?.pas), radio('pas', 'Harga pas', !!j?.pas));
  const saran = baru && SARAN_JASA.filter(n => !ada.has(n.toLowerCase())), s = h('button', { class: 'tombol penuh' }, 'Simpan dan tampilkan');
  const selesai = (r, teks) => { akun.jasa = r.jasa; catat(); d.close(); gambar(); kabarSimpan(teks); };
  const d = dialog(baru ? 'Jasa baru' : 'Ubah jasa', h('form', { class: 'isian', novalidate: true, onsubmit: e => { e.preventDefault(); if (nama.e.value.trim().length < 3) { g.textContent = 'Isi nama jasanya dulu.'; g.hidden = false; return; }
    kerjakan(s, 'Menyimpan...', g, async () => selesai(await minta('jasa.simpan', { jasa: { id, nama: nama.e.value, ongkos: Number(harga.e.value.replace(/\D/g, '')) || null, pas: pas.querySelector(':checked').value === 'pas', ket: ket.e.value }, dasar: j?.diubah }), 'Jasa tampil di katalog.')); } },
    nama.w, saran?.length > 0 && !j?.nama && h('div', { class: 'saran' }, h('div', {}, saran.map(n => h('button', { type: 'button', onclick: () => { nama.e.value = n; harga.e.focus(); } }, n)))), harga.w, pas, ket.w, g, s,
    !baru && h('button', { class: 'teks-tombol', type: 'button', onclick: e => { if (confirm('Hapus jasa ini dari katalog?')) kerjakan(e.currentTarget, 'Menghapus...', g, async () => selesai(await minta('jasa.hapus', { id }), 'Jasa dihapus dari katalog.')); } }, 'Hapus jasa')));
}
/* ---------- Kata pelanggan ---------- */
function layarUcapan() {
  const d = [...akun.testimoni ?? []].reverse();
  return h('div', {}, h('div', { class: 'judul' }, h('h2', {}, 'Kata pelanggan'), h('button', { class: 'tombol tipis', type: 'button', onclick: () => formUcapan() }, tanda('tambah'), 'Tambah')),
    h('p', { class: 'jarak' }, 'Salin ucapan pelanggan dari WhatsApp. Tulis apa adanya dan minta izinnya dulu. Tanda petik ditambahkan otomatis.'),
    h('div', { class: 'daftar-ucapan' }, d.map((t, urutan) => h('div', { class: 'baris-ucapan' }, kartuUcapan(t, { urutan, foto: t.foto && fotoSendiri(t.foto, '', true), bawah: model.find(m => m.id === t.model) && h('small', {}, model.find(m => m.id === t.model).nama) }), h('button', { class: 'teks-tombol berikon', type: 'button', 'aria-label': `Ubah ucapan ${t.nama}`, onclick: () => formUcapan(t) }, tanda('ubah'), 'Ubah')))),
    h('p', { class: 'jarak' }, h('a', { href: '#/model' }, 'Kembali ke Model')));
}
function formUcapan(t) {
  const id = t?.id ?? 't-' + crypto.randomUUID(), g = kotakGalat(), pilihan = model.filter(m => m.status !== 'sampah' || m.id === t?.model);
  const kata = isian('Ucapan pelanggan', { tag: 'textarea', rows: 4, maxlength: '300', nilai: t?.isi, placeholder: 'Salin dari chat WhatsApp' }, 'Tidak perlu memakai tanda petik.'), nama = isian('Nama yang ditampilkan', { maxlength: '40', nilai: t?.nama, placeholder: 'Misalnya: Bu Ani' }, 'Nama panggilan sudah cukup.');
  const untuk = isian('Untuk model (boleh dikosongkan)', { tag: 'select' }); untuk.e.append(h('option', { value: '' }, 'Tidak dikaitkan'), ...pilihan.map(m => h('option', { value: m.id }, m.nama))); untuk.e.value = pilihan.some(m => m.id === t?.model) ? t.model : '';
  const izin = h('input', { type: 'checkbox', checked: !!t }), kataIzin = h('span', {}), s = h('button', { class: 'tombol penuh' }, 'Simpan dan tampilkan');
  /* Foto profil boleh kosong; gantinya ikon. Mengganti foto berarti izinnya perlu dipastikan lagi. */
  let foto = t?.foto ?? null; const wadah = h('div', { class: 'pilih-wajah' }), berkasFoto = h('input', { type: 'file', accept: 'image/*', onchange: async () => { const b = berkasFoto.files[0]; berkasFoto.value = ''; if (!b) return; g.hidden = true; try { const r = await kecilkanFoto(b, true); if (!d.isConnected) return; if (foto) lepasFoto(foto.id); foto = { id: siapkanFoto(r) }; izin.checked = false; susunFoto(); } catch (e) { g.textContent = e.message; g.hidden = false; } } });
  function susunFoto() {
    isi(wadah, h('span', { class: 'wajah' }, foto ? fotoSendiri(foto, 'Foto pelanggan', true) : tanda('orang')), h('div', {}, h('label', { class: 'tombol tipis' }, tanda('foto'), foto ? 'Ganti foto' : 'Tambah foto', berkasFoto), foto && h('button', { class: 'teks-tombol', type: 'button', onclick: () => { lepasFoto(foto.id); foto = null; susunFoto(); } }, 'Hapus foto')));
    kataIzin.textContent = foto ? 'Pelanggan sudah mengizinkan ucapan dan fotonya ditampilkan' : 'Pelanggan sudah mengizinkan ucapannya ditampilkan';
  }
  const selesai = (r, teks) => { akun.testimoni = r.testimoni; catat(); d.close(); gambar(); kabarSimpan(teks); };
  const d = dialog(t ? 'Ubah ucapan' : 'Ucapan baru', h('form', { class: 'isian', novalidate: true, onsubmit: e => { e.preventDefault(); if (!izin.checked) { g.textContent = 'Minta izin pelanggan dulu, lalu centang kotaknya.'; g.hidden = false; return; }
    kerjakan(s, 'Menyimpan...', g, async tahap => { const berkas = await kumpulkanFoto(foto ? [foto.id] : [], tahap); tahap('Menyimpan...'); const r = await minta('testimoni.simpan', { berkas, testimoni: { id, isi: kata.e.value, nama: nama.e.value, model: untuk.e.value || null, foto: foto?.id ?? null, izin: izin.checked }, dasar: t?.diubah }); fotoTerpakai(berkas); selesai(r, 'Ucapan tampil di katalog.'); }); } },
    kata.w, h('div', {}, h('span', { class: 'label' }, 'Foto profil (boleh kosong)'), wadah), nama.w, untuk.w, h('div', { class: 'pilihan' }, h('label', {}, izin, kataIzin)), g, s,
    t && h('button', { class: 'teks-tombol', type: 'button', onclick: e => { if (confirm('Hapus ucapan ini dari katalog?')) kerjakan(e.currentTarget, 'Menghapus...', g, async () => selesai(await minta('testimoni.hapus', { id }), 'Ucapan dihapus dari katalog.')); } }, 'Hapus ucapan')));
  d.addEventListener('close', () => { if (foto) lepasFoto(foto.id); });
  susunFoto();
}
/* ---------- Lainnya ---------- */
function layarLain() {
  const g = kotakGalat(), ambil = e => kerjakan(e.currentTarget, 'Mengambil...', g, async () => { catat(await gudang.segarkan()); gambar(); kabar('Data sudah terbaru.'); });
  const keluar = async e => { if (kotor && !confirm('Perubahan belum disimpan. Tetap keluar?')) return; const id = akun.akun.id, n = bacaTunda(id).length; if (n && !confirm(`${n} catatan uang belum terkirim ke Google dan akan hilang. Tetap keluar?`)) return; if (gudang.sibuk()) { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Menyelesaikan katalog...'; await gudang.selesaikan().catch(() => {}); } kosongkanTunda(id); kotor = false; lupakan(); history.replaceState(null, '', location.pathname); layarMasuk(); };
  return h('div', { class: 'lain' }, MODE_CONTOH ? h('section', { class: 'kartu' }, h('h2', {}, 'Ini ruang contoh'), h('p', {}, 'Begini tampilannya setelah dipakai sekitar setahun. Semua nama, foto, dan angkanya karangan.'), h('div', { class: 'deret' }, h('a', { class: 'tombol', href: D + 'kelola/' }, 'Buka ruang saya sendiri'))) : h('section', { class: 'kartu' }, h('h2', {}, 'Akun dan data'), h('p', {}, `Masuk sebagai ${akun.akun.email}.`), h('p', { class: 'halus' }, `Data di HP ini diambil dari Google ${akun.diambil ? new Date(akun.diambil).toLocaleString('id-ID', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'sebelumnya'}.`), g, h('p', {}, 'Data dan foto ada di folder Jaitke di Google Drive Anda. Jangan menghapus atau membagikan folder itu.'),
    h('div', { class: 'deret' }, h('button', { class: 'tombol tipis', type: 'button', onclick: ambil }, tanda('segarkan'), 'Ambil data terbaru'), h('a', { href: `https://drive.google.com/drive/folders/${akun.akar}`, target: '_blank', rel: 'noopener', class: 'berikon' }, tanda('folder'), 'Buka folder di Drive'), h('button', { class: 'teks-tombol berikon', type: 'button', onclick: keluar }, tanda('pergi'), 'Keluar'))), h('section', { class: 'kartu' }, h('h2', {}, 'Panduan bergambar'), h('div', { class: 'deret' }, h('a', { class: 'berikon', href: D + 'panduan/' }, tanda('buku'), 'Memulai usaha dengan Jaitke'), !terpasang() && h('a', { class: 'berikon', href: D + 'panduan/#pasang' }, tanda('ponsel'), 'Pasang di layar utama HP'), !MODE_CONTOH && h('a', { class: 'berikon', href: D + 'kelola/?contoh=1' }, tanda('lihat'), 'Lihat contoh yang sudah penuh')),
      tombolPasang(f => h('button', { class: 'tombol', type: 'button', onclick: f }, tanda('masuk'), 'Pasang sekarang'))),
    dukungan(), tentang(), h('p', {}, h('a', { href: D + 'privasi/' }, 'Privasi dan data')));
}
/* ---------- Mulai ---------- */
const jeda = ms => new Promise(r => setTimeout(r, ms));
/* Layar pembuka tampil sampai logonya selesai dijahit dan data terbaru diambil, paling lama 4 detik. */
async function tutupPembuka(kerja) {
  const p = document.getElementById('pembuka');
  /* Menunggu animasinya sendiri, bukan jam sejak alamat dibuka: di internet lambat logonya baru tampil belakangan. */
  const logo = [...p.querySelectorAll('.benang,.jarum')].flatMap(e => e.getAnimations?.() ?? []).map(a => a.finished.catch(() => {}));
  await Promise.all([Promise.race([Promise.all(logo).then(() => jeda(250)), jeda(3000)]), Promise.race([kerja, jeda(4000)])]);
  p.classList.add('selesai'); setTimeout(() => p.remove(), 350);
}
async function mulai() {
  simpanAplikasi();
  if (siapDipakai()) muatPustaka().catch(() => {});
  if (MODE_CONTOH) kosongkanTunda('contoh');
  if (!(akun?.akun && model && (MODE_CONTOH || siapDipakai()))) { layarMasuk(); return tutupPembuka(); }
  if (!profil) location.hash = '#/profil';
  gambar();
  /* Setelah dimuat ulang, sambungan masih ada, jadi data terbaru diambil tanpa jendela Google. */
  tutupPembuka(tersambung() && navigator.onLine ? sambung().then(gambarBilaLuang).catch(() => {}) : null);
}
mulai();
