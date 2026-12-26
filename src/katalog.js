import './gaya/huruf.js';
import './gaya/katalog.css';
import { h, isi, dialog, simpanan, salin, tulisanLogo, bintang } from './lib/dom.js';
import { unduhUmum, siapDipakai } from './lib/google.js';
import { periksaKatalog, palingDipesan } from './lib/aturan.js';
import { kartuUcapan, isiJasa } from './lib/kartu.js';
import { idKatalog, linkWa, linkPesan, linkKatalog, namaTampil, ongkos } from './lib/toko.js';
import { pasangFoto } from './lib/foto.js';
import { tanda } from './lib/tanda.js';
import { PEMBUAT } from './konfigurasi.js';
import { CONTOH } from './contoh.js';
const app = document.getElementById('app'), t = new URLSearchParams(location.search).get('t'), contoh = t === 'contoh', kode = contoh ? 'contoh' : idKatalog(t);
const DASAR = import.meta.env.BASE_URL;
let data, pilih = 'Semua', laris = false, terbuka;
const link = id => contoh ? `${location.origin}${location.pathname}?t=contoh${id ? '#m=' + id : ''}` : linkKatalog(kode, id);
const foto = (f, besar, alt, segera) => pasangFoto(h('img', { alt, loading: segera ? 'eager' : 'lazy', fetchpriority: segera ? 'high' : undefined }), besar ? f.b : f.k, besar ? 1280 : 480);
const keWa = (kelas, alamat, ...isinya) => contoh ? h('button', { class: kelas, type: 'button', onclick: () => dialog('Ini hanya contoh', h('p', {}, 'Di katalog sungguhan, tombol ini membuka WhatsApp penjahit dengan pesan yang sudah menyebut yang ditanyakan.')) }, ...isinya) : h('a', { class: kelas, href: alamat(), target: '_blank', rel: 'noopener' }, ...isinya);
const tombolWa = (teks, m) => keWa('tombol', () => linkWa(data.profil.wa, m?.nama, m && link(m.id)), tanda('pesan'), teks);
const kaki = () => h('footer', { class: 'lebar kaki' }, h('hr', { class: 'jelujur', style: 'margin-bottom:20px' }), h('p', {}, 'Isi katalog menjadi tanggung jawab penjahit yang bersangkutan.'), h('p', {}, h('a', { href: DASAR, class: 'didukung' }, 'Dibuat dengan ', tulisanLogo()), ` · by ${PEMBUAT}`));
const kosong = (judul, teks, ...lain) => h('div', { class: 'lebar kosong' }, h('h2', {}, judul), h('p', {}, teks), ...lain);
const ucapan = (t, urutan, tautan = true) => { const m = data.model.find(x => x.id === t.model); return kartuUcapan(t, { urutan, foto: t.foto && pasangFoto(h('img', { alt: '', loading: 'lazy' }), t.foto.k, 160), bawah: tautan && m && h('a', { href: '#m=' + m.id }, m.nama) }); };
const UCAPAN_AWAL = 6;
function bagianUcapan() {
  const semua = data.testimoni ?? []; if (!semua.length) return null;
  const w = h('div', { class: 'kata-isi' }), tombol = h('button', { class: 'tombol tipis', type: 'button', onclick: () => { susun(semua.length); w.children[UCAPAN_AWAL]?.querySelector('a')?.focus({ preventScroll: true }); } }, `Lihat semua (${semua.length})`);
  const susun = n => { isi(w, semua.slice(0, n).map((t, i) => ucapan(t, i))); tombol.hidden = semua.length <= n; };
  susun(UCAPAN_AWAL);
  return h('section', { class: 'kata' }, h('div', { class: 'judul-bagian' }, h('h2', {}, 'Kata pelanggan'), h('small', {}, `${semua.length} ucapan`)), w, tombol, h('small', { class: 'asal' }, contoh ? 'Ucapan di halaman contoh ini karangan, bukan dari pelanggan sungguhan.' : 'Ucapan ditulis ulang oleh penjahit atas izin pelanggan.'));
}
/* Jasa kecil sudah ada ongkosnya. Selain itu diarahkan untuk bertanya dulu. */
const bagianJasa = () => data.jasa?.length > 0 && h('section', { class: 'jasa', id: 'jasa' }, h('div', { class: 'judul-bagian' }, h('h2', {}, 'Jasa kecil dan permak')), h('p', {}, 'Ketuk salah satu untuk langsung bertanya.'),
  h('ul', {}, data.jasa.map(j => h('li', {}, keWa('baris-jasa', () => linkPesan(data.profil.wa, `Halo, saya mau tanya jasa "${j.nama}" yang ada di katalog. Apakah bisa dikerjakan?`), ...isiJasa(j), tanda('pesan'))))),
  h('div', { class: 'khusus' }, tanda('pita'), h('div', {}, h('h3', {}, 'Butuh yang lain?'), h('p', {}, 'Ukuran khusus, model sendiri, atau perbaikan yang belum ada di daftar bisa ditanyakan dulu.')), keWa('tombol tipis', () => linkPesan(data.profil.wa, 'Halo, saya ingin jahitan khusus yang belum ada di katalog. Boleh saya jelaskan dulu kebutuhannya?'), tanda('pesan'), 'Tanya jahitan khusus')));
function gambar() {
  const p = data.profil;
  if (!p) return isi(app, h('main', {}, kosong('Katalog sedang disiapkan', 'Penjahit belum mengisi profil usahanya. Coba lagi nanti.')), kaki());
  const kat = [...new Set(data.model.map(m => m.kategori))];
  if (!kat.includes(pilih)) pilih = 'Semua';
  document.title = `${namaTampil(p)} · Katalog jahitan`;
  const kisi = h('div', { class: 'kisi' });
  const juara = palingDipesan(data.model), adaPesanan = data.model.some(m => m.dipesan);
  const susun = () => isi(kisi, data.model.filter(m => pilih === 'Semua' || m.kategori === pilih).sort((a, b) => laris ? (b.dipesan ?? 0) - (a.dipesan ?? 0) : 0).map((m, i) => h('button', { class: 'model', type: 'button', onclick: () => { location.hash = 'm=' + m.id; } }, foto(m.foto[0], false, '', i < 4), h('h3', {}, m.nama), h('small', {}, ongkos(m.ongkosMulai)), m.dipesan > 0 && h('span', { class: 'dipesan' }, bintang(), juara.has(m.id) ? `Paling banyak dipesan · ${m.dipesan} kali` : `Dipesan ${m.dipesan} kali`))));
  const urut = h('div', { class: 'urut', role: 'group', 'aria-label': 'Urutkan' }, [['Terbaru', false], ['Paling banyak dipesan', true]].map(([t, v]) => h('button', { type: 'button', 'aria-pressed': String(laris === v), onclick: e => { laris = v; urut.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); susun(); } }, t)));
  const saring = h('nav', { class: 'saring', 'aria-label': 'Kategori' }, ['Semua', ...kat].map(k => h('button', { type: 'button', 'aria-pressed': String(k === pilih), onclick: e => { pilih = k; saring.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); susun(); } }, k)));
  susun();
  isi(app, contoh && h('div', { class: 'contoh' }, h('p', { class: 'lebar' }, 'Contoh katalog dengan data fiktif. ', h('a', { href: DASAR + 'kelola/?contoh=1' }, 'Lihat ruang penjahitnya'))),
    h('header', { class: 'lebar kepala' }, h('h1', {}, namaTampil(p)),
      h('div', { class: 'keterangan' }, p.nama !== namaTampil(p) && h('span', {}, p.nama), p.daerah && h('span', { class: 'berikon' }, tanda('tempat'), p.daerah), h('span', { class: `status ${p.status}` }, p.status === 'penuh' ? 'Antrean penuh' : 'Menerima jahitan'), p.lamaHari && h('span', { class: 'berikon' }, tanda('jam'), `Selesai sekitar ${p.lamaHari} hari`)),
      p.tentang && h('p', { class: 'tentang' }, p.tentang),
      p.status === 'penuh' && h('p', { class: 'tentang' }, 'Antrean sedang penuh. Anda tetap bisa bertanya untuk jadwal berikutnya.'),
      h('div', { class: 'deret ajakan' }, tombolWa('Tanya lewat WhatsApp'), data.jasa?.length > 0 && h('button', { class: 'teks-tombol berikon', type: 'button', onclick: () => document.getElementById('jasa').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, tanda('gunting'), 'Lihat jasa kecil'))),
    h('main', { class: 'lebar' }, h('hr', { class: 'jelujur' }), kat.length > 1 && saring, adaPesanan && data.model.length > 1 && urut, data.model.length ? kisi : !data.jasa?.length && kosong('Belum ada model', 'Model jahitan akan tampil di sini. Anda tetap bisa bertanya lewat WhatsApp.'),
      bagianJasa(), bagianUcapan()), kaki());
  bukaDariAlamat();
}
function bukaDariAlamat() {
  const id = new URLSearchParams(location.hash.slice(1)).get('m'), m = data?.model.find(x => x.id === id);
  if (terbuka?.id === id && terbuka?.d.open) return;
  const lama = terbuka; terbuka = null; lama?.d.close();
  if (!m) return;
  const d = dialog(m.nama, h('div', { class: 'detail-foto', tabindex: m.foto.length > 1 ? 0 : undefined, 'aria-label': 'Foto model' }, m.foto.map((f, i) => foto(f, true, `${m.nama}, foto ${i + 1}`))),
    h('p', {}, h('strong', {}, ongkos(m.ongkosMulai)), ` · ${m.kategori}`), m.dipesan > 0 && h('p', { class: 'dipesan' }, bintang(), `Sudah dipesan ${m.dipesan} kali`), m.catatan && h('p', { class: 'catatan' }, m.catatan),
    data.testimoni?.filter(t => t.model === m.id).slice(0, 3).map((t, i) => ucapan(t, i, false)),
    h('div', { class: 'deret' }, tombolWa('Tanya model ini', m), h('button', { class: 'teks-tombol berikon', type: 'button', onclick: () => bagikan(m) }, tanda('bagikan'), 'Bagikan')));
  terbuka = { id, d };
  d.addEventListener('close', () => { if (terbuka?.d === d) { terbuka = null; history.replaceState(null, '', location.pathname + location.search); } });
}
async function bagikan(m) {
  try { if (navigator.share) return await navigator.share({ title: m.nama, text: `${m.nama} · ${namaTampil(data.profil)}`, url: link(m.id) }); } catch (e) { if (e.name === 'AbortError') return; }
  salin(link(m.id));
}
async function mulai() {
  if (!kode) return isi(app, h('main', {}, kosong('Link katalog belum benar', 'Minta penjahit mengirim ulang link katalognya. Mungkin ada bagian yang terpotong.', h('a', { class: 'tombol', href: '?t=contoh' }, 'Lihat contoh katalog'))), kaki());
  if (contoh) { data = CONTOH; return gambar(); }
  const simpan = simpanan.ambil('katalog:' + kode);
  if (simpan) { data = simpan; gambar(); } else isi(app, h('main', { class: 'lebar kosong', 'aria-busy': 'true' }, h('p', {}, 'Membuka katalog...')));
  try {
    if (!siapDipakai()) throw new Error('Jaitke sedang disiapkan. Coba lagi nanti.');
    const baru = periksaKatalog(await unduhUmum(kode));
    simpanan.simpan('katalog:' + kode, baru);
    if (JSON.stringify(baru) !== JSON.stringify(data)) { data = baru; gambar(); }
  } catch (g) {
    if (!data) isi(app, h('main', {}, kosong('Katalog belum bisa dibuka', g.message, h('button', { class: 'tombol', type: 'button', onclick: mulai }, 'Coba lagi'))), kaki());
  }
}
addEventListener('hashchange', bukaDariAlamat);
mulai();
