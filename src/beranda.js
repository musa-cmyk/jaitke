import './gaya/huruf.js';
import './gaya/beranda.css';
import { h, isi } from './lib/dom.js';
import { NAMA_ASLI, PEMBUAT } from './konfigurasi.js';
import { tentang, dukungan } from './standar/tentang.js';
import { tanda } from './lib/tanda.js';
import { CONTOH } from './contoh.js';
const D = import.meta.env.BASE_URL, manfaat = (j, t) => h('div', {}, h('h3', {}, j), h('p', {}, t));
isi(document.getElementById('app'),
  h('header', { class: 'lebar muka' }, h('img', { class: 'logo', src: D + 'jaitke-logo.svg', alt: NAMA_ASLI }),
    h('div', { class: 'isi' }, h('h1', {}, 'Jahitan Anda layak dilihat banyak orang.'), h('p', {}, 'Pajang model yang sudah jadi, lalu bagikan satu link. Pelanggan melihat dan bertanya langsung lewat WhatsApp Anda.'),
      h('div', { class: 'deret' }, h('a', { class: 'tombol', href: D + 'kelola/' }, 'Buka ruang penjahit'), h('a', { class: 'tombol tipis', href: D + 'katalog/?t=contoh' }, 'Lihat contoh katalog'), h('a', { href: D + 'kelola/?contoh=1' }, 'Lihat contoh ruang penjahit'))),
    h('div', { class: 'contoh-foto' }, CONTOH.model.slice(0, 3).map(m => h('img', { src: m.foto[0].k, alt: `Contoh ${m.nama}` })))),
  h('main', { class: 'lebar' }, h('hr', { class: 'jelujur' }),
    h('section', { class: 'bagian' }, h('h2', {}, 'Dibuat untuk penjahit'), h('div', { class: 'manfaat' },
      manfaat('Pelanggan tidak perlu memasang apa pun', 'Katalog terbuka dari link di WhatsApp, Instagram, atau Facebook.'),
      manfaat('Uang jahitan tercatat', 'Catat uang masuk dan keluar, lalu lihat hasil bersih tiap bulan. Hanya Anda yang bisa melihatnya.'),
      manfaat('Pakai nama usaha sendiri', `Katalog tampil dengan nama usaha Anda. ${NAMA_ASLI} hanya tertulis kecil di bawah.`),
      manfaat('Data tetap milik Anda', 'Setiap penjahit punya ruang dan katalog sendiri, tersimpan di Google Drive masing-masing.'))),
    h('section', { class: 'bagian', style: 'padding-top:0' }, h('h2', {}, 'Mulai memakai'), h('ol', { class: 'langkah' },
      h('li', {}, h('h3', {}, 'Masuk dengan Google'), h('p', {}, 'Tidak ada yang perlu dipasang. Tempat menyimpan data dibuat otomatis.'), h('a', { class: 'tombol tipis', href: D + 'kelola/' }, 'Masuk')),
      h('li', {}, h('h3', {}, 'Tambahkan model'), h('p', {}, 'Ambil foto dari HP, beri nama dan ongkos, lalu terbitkan.')),
      h('li', {}, h('h3', {}, 'Bagikan link'), h('p', {}, 'Kirim ke pelanggan atau pasang di status dan bio.'))), h('p', { class: 'deret', style: 'margin-top:22px' }, h('a', { class: 'tombol tipis', href: D + 'panduan/' }, tanda('buku'), 'Panduan bergambar'), h('a', { class: 'berikon', href: D + 'panduan/#pasang' }, tanda('ponsel'), 'Pasang di layar utama HP'))),
    dukungan(), tentang()),
  h('footer', { class: 'lebar kaki' }, `by ${PEMBUAT} · `, h('a', { href: D + 'privasi/' }, 'Privasi')));
