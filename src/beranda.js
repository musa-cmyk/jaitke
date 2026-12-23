import './gaya/huruf.js';
import './gaya/beranda.css';
import { h, isi } from './lib/dom.js';
import { NAMA_ASLI, PEMBUAT } from './konfigurasi.js';
import { tentang, dukungan } from './standar/tentang.js';
import { CONTOH } from './contoh.js';
const D = import.meta.env.BASE_URL, manfaat = (j, t) => h('div', {}, h('h3', {}, j), h('p', {}, t));
isi(document.getElementById('app'),
  h('header', { class: 'lebar muka' }, h('img', { class: 'logo', src: D + 'jaitke-logo.svg', alt: NAMA_ASLI }),
    h('div', { class: 'isi' }, h('h1', {}, 'Jahitan Anda layak dilihat banyak orang.'), h('p', {}, 'Pajang model yang sudah jadi, lalu bagikan satu link. Pelanggan melihat dan bertanya langsung lewat WhatsApp Anda.'),
      h('div', { class: 'deret' }, h('a', { class: 'tombol', href: D + 'kelola/' }, 'Buka ruang penjahit'), h('a', { class: 'tombol tipis', href: D + 'katalog/?t=contoh' }, 'Lihat contoh katalog'))),
    h('div', { class: 'contoh-foto' }, CONTOH.model.slice(0, 3).map(m => h('img', { src: m.foto[0].k, alt: `Contoh ${m.nama}` })))),
  h('main', { class: 'lebar' }, h('hr', { class: 'jelujur' }),
    h('section', { class: 'bagian' }, h('h2', {}, 'Dibuat untuk penjahit'), h('div', { class: 'manfaat' },
      manfaat('Pelanggan tidak perlu memasang apa pun', 'Katalog terbuka dari link di WhatsApp, Instagram, atau Facebook.'),
      manfaat('Pakai nama usaha sendiri', `Katalog tampil dengan nama usaha Anda. ${NAMA_ASLI} hanya tertulis kecil di bawah.`),
      manfaat('Data tetap milik Anda', 'Foto dan catatan tersimpan di Google Drive dan Sheet Anda, bukan di server kami.'))),
    h('section', { class: 'bagian', style: 'padding-top:0' }, h('h2', {}, 'Mulai memakai'), h('ol', { class: 'langkah' },
      h('li', {}, h('h3', {}, 'Pasang sekali'), h('p', {}, 'Butuh akun Google dan laptop.'), h('a', { class: 'tombol tipis', href: D + 'panduan/' }, 'Buka panduan memasang')),
      h('li', {}, h('h3', {}, 'Tambahkan model'), h('p', {}, 'Ambil foto dari HP, beri nama dan ongkos, lalu terbitkan.')),
      h('li', {}, h('h3', {}, 'Bagikan link'), h('p', {}, 'Kirim ke pelanggan atau pasang di status dan bio.')))),
    dukungan(), tentang()),
  h('footer', { class: 'lebar kaki' }, `by ${PEMBUAT}`));
