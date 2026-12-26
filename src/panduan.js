import './gaya/huruf.js';
import './gaya/beranda.css';
import './gaya/panduan.css';
import { h, isi } from './lib/dom.js';
import { tanda } from './lib/tanda.js';
import { iphone, terpasang, tombolPasang, simpanAplikasi } from './lib/pasang.js';
import { NAMA_ASLI, PEMBUAT } from './konfigurasi.js';
const D = import.meta.env.BASE_URL, app = document.getElementById('app');
const langkah = (gambar, alt, judul, ...teks) => h('li', {}, h('div', {}, h('h3', {}, judul), ...teks.map(t => typeof t === 'string' ? h('p', {}, t) : t)), h('img', { src: `${D}panduan/${gambar}`, alt, width: 360, height: 480, loading: 'lazy' }));
const daftar = (...x) => h('ul', {}, x.map(t => h('li', {}, t)));
const MULAI = () => [
  h('p', { class: 'pembuka' }, 'Dari foto jahitan pertama sampai uang pertama tercatat. Siapkan HP, akun Google, dan 3 sampai 5 foto hasil jahitan.'),
  h('ol', { class: 'langkah bergambar' },
    langkah('foto.svg', 'Dua contoh foto baju: yang terang dan utuh dianjurkan, yang gelap dan terpotong dihindari', 'Foto hasil jahitan', 'Foto yang jelas membuat orang berani bertanya.', daftar('Gantung baju di depan dinding polos.', 'Foto siang hari di dekat jendela.', 'Pastikan seluruh baju terlihat.', 'Jika ada wajah orang, minta izinnya dulu.')),
    langkah('masuk.webp', 'Halaman masuk Jaitke, tombol Masuk dengan Google dilingkari', 'Masuk dengan Google', 'Buka ruang penjahit, lalu tekan "Masuk dengan Google". Pilih akun Anda dan izinkan Jaitke menyimpan berkasnya.', 'Tempat menyimpan data dibuat otomatis di Google Drive Anda.'),
    langkah('profil.webp', 'Isian profil usaha dengan contoh nama Jahit Bu Siti', 'Kenalkan usaha Anda', 'Isi nama usaha dan nomor WhatsApp. "Nama aplikasi Anda" menjadi judul katalog.', 'Isi daerah dengan desa atau kecamatan saja. Alamat lengkap cukup diberikan lewat WhatsApp.'),
    langkah('model.webp', 'Isian model baru dengan foto gamis dan ongkos 150.000', 'Tambahkan model', 'Pilih foto, beri nama, lalu isi ongkos mulai. Kalau ongkosnya belum pasti, kosongkan saja. Di katalog akan tertulis "Tanya harga".'),
    langkah('terbit.webp', 'Tombol Terbitkan di bagian bawah isian model dilingkari', 'Terbitkan', 'Jawab pertanyaan soal wajah di foto, lalu tekan "Terbitkan". Pilih "Simpan sebagai draf" kalau belum siap tampil.'),
    langkah('jasa.webp', 'Daftar jasa kecil dengan ongkosnya, tombol Tambah dilingkari', 'Tulis jasa kecil', 'Di menu Model, buka "Jasa kecil". Tulis pekerjaan ringan beserta ongkosnya, misalnya menambal bagian sobek.', 'Pesanan khusus tidak perlu ditulis. Katalog sudah menyediakan tombol untuk bertanya dulu.'),
    langkah('bagikan.webp', 'Kartu Link katalog Anda, tombol Bagikan dilingkari', 'Bagikan link katalog', 'Tekan "Bagikan", lalu pasang linknya di status WhatsApp, bio Instagram, atau grup warga.', 'Linknya tetap sama walaupun modelnya bertambah. Untuk status WhatsApp, buka "Atur" di sebuah model, tekan "Bagikan", lalu "Buat gambar promosi".'),
    langkah('pelanggan.webp', 'Tampilan katalog di HP pelanggan, tombol Tanya model ini dilingkari', 'Pelanggan bertanya lewat WhatsApp', 'Pelanggan menekan "Tanya model ini" dan pesannya sudah menyebut nama model. Sepakati hal ini di chat:', daftar('Ukuran badan dan jenis kain.', 'Ongkos dan uang muka.', 'Tanggal jadi.')),
    langkah('uang.webp', 'Menu Uang, tombol Uang masuk dilingkari', 'Catat uangnya', 'Tekan "Uang masuk" setiap menerima bayaran, dan "Uang keluar" saat membeli benang, resleting, atau kain. Uang bersih dihitung otomatis.', 'Tidak ada internet? Catatan tetap tersimpan di HP dan bisa dikirim nanti.'),
    langkah('pesanan.webp', 'Kotak Atur model, jumlah pesanan dilingkari', 'Tandai model yang dipesan', 'Buka menu Model, tekan "Atur", lalu tambah jumlah pesanan. Pelanggan jadi tahu model mana yang paling banyak dipesan.')),
  h('section', { class: 'kartu' }, h('h2', {}, 'Cara sederhana menentukan ongkos'), h('p', {}, 'Jumlahkan tiga hal, lalu bandingkan dengan harga penjahit lain di sekitar Anda.'), daftar('Bahan yang Anda sediakan, seperti benang, kancing, dan resleting.', 'Lama mengerjakan dikali upah per jam yang Anda anggap pantas.', 'Listrik dan perawatan mesin.'), h('p', {}, 'Catat uang keluar sejak awal supaya angkanya makin tepat.')),
  h('div', { class: 'deret' }, h('a', { class: 'tombol', href: D + 'kelola/' }, 'Buka ruang penjahit'), h('a', { class: 'tombol tipis', href: D + 'katalog/?t=contoh' }, 'Lihat contoh katalog'))
];
const ANDROID = () => [
  tombolPasang(f => h('section', { class: 'kartu langsung' }, h('h2', {}, 'HP ini bisa langsung memasang'), h('button', { class: 'tombol', type: 'button', onclick: f }, tanda('masuk'), 'Pasang sekarang'), h('p', {}, 'Atau ikuti langkah di bawah.'))),
  h('ol', { class: 'langkah bergambar' },
    langkah('android-1.svg', 'Chrome dengan tombol titik tiga di kanan atas dilingkari', 'Buka Jaitke di Chrome', h('p', {}, 'Buka ', h('a', { href: D + 'kelola/' }, 'ruang penjahit'), ', lalu tekan titik tiga di kanan atas.'), 'Kalau linknya terbuka di dalam Instagram atau Facebook, pilih "Buka di Chrome" dulu.'),
    langkah('android-2.svg', 'Menu Chrome, pilihan Instal dan buat pintasan dilingkari', 'Pilih "Instal dan buat pintasan"', 'Di sebagian HP tulisannya "Tambahkan ke layar utama" atau "Instal aplikasi".'),
    langkah('android-3.svg', 'Kotak pemasangan Jaitke, tombol Instal dilingkari', 'Tekan "Instal"', 'Tunggu sebentar sampai pemasangan selesai.'),
    langkah('android-4.svg', 'Layar utama HP dengan ikon Jaitke dilingkari', 'Buka dari layar utama', 'Ikon Jaitke muncul bersama aplikasi lain. Kalau belum terlihat, cari di daftar semua aplikasi.'))
];
const IPHONE = () => [h('ol', { class: 'langkah bergambar' },
  langkah('iphone-1.svg', 'Safari dengan tombol menu di bagian bawah dilingkari', 'Buka Jaitke di Safari', h('p', {}, 'Buka ', h('a', { href: D + 'kelola/' }, 'ruang penjahit'), ', tekan tombol menu di bagian bawah, lalu pilih "Bagikan".'), 'Di sebagian iPhone, tombol Bagikan (kotak dengan panah ke atas) langsung terlihat.'),
  langkah('iphone-2.svg', 'Daftar pilihan Bagikan, Tambah ke Layar Utama dilingkari', 'Pilih "Tambah ke Layar Utama"', 'Geser daftarnya ke atas. Kalau tidak ada, tekan "Edit Tindakan" di bagian paling bawah, lalu tambahkan.'),
  langkah('iphone-3.svg', 'Sakelar Buka sebagai App Web menyala, tombol Tambah dilingkari', 'Tekan "Tambah"', 'Nyalakan "Buka sebagai App Web" jika pilihannya ada.'),
  langkah('iphone-4.svg', 'Layar utama iPhone dengan ikon Jaitke dilingkari', 'Buka dan masuk sekali lagi', 'Aplikasi di layar utama meminta masuk dengan Google sekali lagi. Data Anda tetap sama.', 'Kalau jendela Google tidak kembali ke Jaitke, pakai Jaitke lewat Safari.'))];
let hp = iphone ? 'iphone' : 'android';
const pilihan = (label, x, kini, pilih) => h('div', { class: 'pilih', role: 'group', 'aria-label': label }, x.map(([v, t, i]) => h('button', { type: 'button', 'aria-pressed': String(v === kini), onclick: () => pilih(v) }, i && tanda(i), t)));
function gambar() {
  const hal = location.hash === '#pasang' ? 'pasang' : 'mulai', fokus = document.activeElement?.closest?.('.pilih')?.getAttribute('aria-label');
  document.title = `${hal === 'pasang' ? 'Pasang di layar utama' : 'Memulai usaha'} · Panduan ${NAMA_ASLI}`;
  isi(app, h('main', { class: 'lebar panduan' }, h('a', { class: 'balik', href: D + 'kelola/' }, 'Ke ruang penjahit'), h('h1', {}, hal === 'pasang' ? 'Pasang Jaitke di layar utama HP' : 'Memulai usaha jahit dengan Jaitke'),
    pilihan('Pilih panduan', [['mulai', 'Mulai usaha', 'toko'], ['pasang', 'Pasang di HP', 'ponsel']], hal, v => { history.replaceState(null, '', v === 'pasang' ? '#pasang' : location.pathname); gambar(); }),
    ...(hal === 'mulai' ? MULAI() : [h('p', { class: 'pembuka' }, terpasang() ? 'Jaitke sudah terpasang di HP ini. Langkah berikut bisa Anda tunjukkan ke teman.' : 'Setelah dipasang, Jaitke dibuka dari ikon seperti aplikasi lain, tanpa mencari link. Gratis dan hampir tidak memakan ruang.'), pilihan('Jenis HP', [['android', 'Android'], ['iphone', 'iPhone']], hp, v => { hp = v; gambar(); }), ...(hp === 'iphone' ? IPHONE() : ANDROID()), h('p', { class: 'halus' }, 'Gambar ini ilustrasi. Letak dan nama tombol bisa sedikit berbeda di HP Anda.')])),
    h('footer', { class: 'lebar kaki' }, hal === 'mulai' && 'Nama dan angka di gambar hanya contoh. ', `by ${PEMBUAT}`));
  if (fokus) app.querySelector(`[aria-label="${fokus}"] [aria-pressed=true]`)?.focus({ preventScroll: true });
}
addEventListener('hashchange', gambar);
gambar(); simpanAplikasi();
