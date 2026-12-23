import './gaya/huruf.js';
import './gaya/beranda.css';
import { h, isi, salin } from './lib/dom.js';
import { NAMA_ASLI, PEMBUAT } from './konfigurasi.js';
import skrip from '../apps-script/Kode.gs?raw';
const D = import.meta.env.BASE_URL, L = (j, ...x) => h('li', {}, h('h3', {}, j), ...x), P = (...x) => h('p', {}, ...x), B = t => h('strong', {}, t);
isi(document.getElementById('app'), h('main', { class: 'lebar' }, h('a', { class: 'balik', href: D }, `Kembali ke ${NAMA_ASLI}`),
  h('section', { class: 'bagian', style: 'padding-top:8px' }, h('h1', { style: 'font-size:clamp(2rem,8vw,3.4rem);margin-bottom:14px' }, 'Panduan memasang'), h('p', { style: 'max-width:58ch;margin-bottom:28px' }, 'Dikerjakan sekali saja di laptop. Siapkan akun Google milik usaha jahit Anda.'),
    h('ol', { class: 'langkah' },
      L('Buat Google Sheet baru', P('Beri nama bebas, misalnya "Data Jaitke". Sheet ini menyimpan data usaha Anda.'), h('a', { class: 'tombol tipis', href: 'https://sheets.new', target: '_blank', rel: 'noopener' }, 'Buat Sheet')),
      L('Tempel kode skrip', P('Di Sheet, buka ', B('Ekstensi > Apps Script'), '. Hapus isi yang ada, tempel kode ini, lalu simpan.'), h('button', { class: 'tombol', type: 'button', onclick: () => salin(skrip) }, 'Salin kode skrip')),
      L('Siapkan tempat data', P('Muat ulang halaman Sheet. Setelah muncul menu ', B('Jaitke'), ', pilih ', B('1. Siapkan'), '.'), P('Google akan meminta izin dan menampilkan peringatan bahwa aplikasi belum diverifikasi. Itu karena skripnya Anda pasang sendiri. Pilih ', B('Lanjutan'), ', lanjutkan, lalu izinkan. Setelah itu, pilih ', B('1. Siapkan'), ' sekali lagi jika belum muncul tulisan "Jaitke siap".')),
      L('Terbitkan skrip', P('Kembali ke Apps Script, pilih ', B('Deploy > Deployment baru'), ' dengan jenis ', B('Aplikasi web'), ':'), h('ul', {}, h('li', {}, 'Jalankan sebagai: ', B('Saya')), h('li', {}, 'Yang memiliki akses: ', B('Siapa saja'), ' (bukan "Siapa saja yang memiliki Akun Google")')), P('Klik Deploy, lalu salin alamat yang berakhiran ', B('/exec'), '.')),
      L('Buat kode pemasangan', P('Di menu Jaitke pada Sheet, pilih ', B('2. Buat kode pemasangan'), '. Kode berlaku 30 menit dan hanya sekali pakai.')),
      L('Sambungkan', P('Buka ruang penjahit di HP. Tempel alamat skrip, masukkan kode, lalu buat kata sandi.'), h('a', { class: 'tombol', href: D + 'kelola/' }, 'Buka ruang penjahit')))),
  h('section', { class: 'kartu' }, h('h2', {}, 'Jika ada masalah'), P(B('Lupa kata sandi. '), 'Pilih "3. Ganti kata sandi" di menu Jaitke pada Sheet, lalu lakukan langkah 6 lagi. Data tidak hilang.'), P(B('HP hilang. '), 'Lakukan hal yang sama. Semua perangkat lama otomatis keluar.'), P(B('Memperbarui skrip. '), 'Tempel kode terbaru, simpan, lalu buka Deploy > Kelola deployment > Edit dan pilih Versi baru. Jangan membuat deployment baru, karena alamat katalog akan berubah.'), P(B('Jangan bagikan Sheet dan folder Pribadi. '), 'Yang aman dibagikan hanya link katalog.'))),
  h('footer', { class: 'lebar kaki' }, `Dibuat dengan ${NAMA_ASLI} · by ${PEMBUAT}`));
