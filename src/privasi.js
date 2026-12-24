import './gaya/huruf.js';
import './gaya/beranda.css';
import { h, isi } from './lib/dom.js';
import { NAMA_ASLI, PEMBUAT, REPO } from './konfigurasi.js';
const D = import.meta.env.BASE_URL, L = (j, ...x) => h('li', {}, h('h3', {}, j), ...x.map(t => h('p', {}, t)));
isi(document.getElementById('app'), h('main', { class: 'lebar' }, h('a', { class: 'balik', href: D }, `Kembali ke ${NAMA_ASLI}`),
  h('section', { class: 'bagian', style: 'padding-top:8px' }, h('h1', { style: 'font-size:clamp(2rem,8vw,3.4rem);margin-bottom:14px' }, 'Privasi dan data'), h('p', { style: 'max-width:58ch;margin-bottom:28px' }, `${NAMA_ASLI} tidak memiliki server penyimpanan. Pembuatnya tidak menerima data penjahit maupun pelanggan.`),
    h('ol', { class: 'langkah' },
      L('Yang diminta dari akun Google', `${NAMA_ASLI} meminta izin membuat dan membuka berkasnya sendiri di Google Drive Anda. Berkas lain di Drive tidak bisa dibuka. Nama dan alamat email akun dibaca untuk memastikan data yang tampil milik akun yang benar.`),
      L('Tempat data disimpan', 'Profil, model, foto, dan catatan uang tersimpan di folder Jaitke di Google Drive penjahit. Salinan terakhir dan foto ukuran kecil, tanpa kata sandi, disimpan di peramban HP supaya aplikasi cepat terbuka. Catatan uang yang belum terkirim juga menunggu di sana. Salinan itu dihapus saat Anda menekan Keluar, jadi tekan Keluar jika memakai HP orang lain.', 'Izin sementara dari Google disimpan di tab yang sedang terbuka supaya Anda tidak perlu menyambung lagi setelah memuat ulang halaman. Izin itu berlaku sekitar satu jam dan hilang saat tab ditutup.', 'Model di Sampah dihapus setelah 30 hari, saat aplikasi tersambung ke Google. Fotonya dipindah ke Sampah Google Drive, yang dikosongkan Google sekitar 30 hari kemudian.'),
      L('Yang bisa dilihat umum', 'Hanya profil usaha, nomor WhatsApp usaha, dan model yang diterbitkan beserta jumlah pesanannya. Catatan uang, draf, model di Sampah, dan fotonya tetap pribadi. Foto yang pernah terbit mungkin sudah disimpan orang lain.', 'Data lokasi di foto dihapus sebelum diunggah.'),
      L('Pihak lain', 'Data tidak dijual, tidak dipakai untuk iklan, dan tidak dipakai melatih AI. Tidak ada pelacak pengunjung. Situs ini berjalan di GitHub Pages dan memakai layanan Google, jadi keduanya bisa mencatat kunjungan sesuai kebijakan masing-masing.'),
      h('li', {}, h('h3', {}, 'Berhenti memakai'), h('p', {}, 'Hapus folder Jaitke di Drive untuk menghapus data dan katalog. Cabut izinnya di ', h('a', { href: 'https://myaccount.google.com/connections', target: '_blank', rel: 'noopener' }, 'halaman koneksi akun Google'), '.')),
      h('li', {}, h('h3', {}, 'Pertanyaan'), h('p', {}, 'Tulis di ', h('a', { href: REPO + '/issues', target: '_blank', rel: 'noopener' }, 'halaman masalah di GitHub'), '. Jangan menulis data pribadi di sana karena bisa dibaca umum.'))))),
  h('footer', { class: 'lebar kaki' }, `Berlaku sejak 24 Desember 2026 · by ${PEMBUAT}`));
