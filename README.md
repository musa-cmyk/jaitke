# Jaitke

Etalase dan catatan untuk penjahit. *Jaitke* berasal dari bahasa Jawa, artinya "minta dijahitkan".

- **Situs:** https://musa-cmyk.github.io/jaitke/
- **Contoh katalog:** https://musa-cmyk.github.io/jaitke/katalog/?t=contoh
- **Panduan memasang:** https://musa-cmyk.github.io/jaitke/panduan/

Penjahit memajang model, membagikan satu link, lalu pelanggan bertanya lewat WhatsApp. Pelanggan tidak perlu memasang aplikasi atau masuk akun.

## Status

Versi 0.1.0, masih uji coba. Yang sudah ada: pemasangan, profil usaha, model dan foto, serta katalog. Pesanan, DP, dan keuangan menyusul.

## Cara kerja

Situs ini dipakai bersama, tetapi setiap penjahit menyimpan datanya sendiri di Google Sheet dan Drive miliknya lewat `apps-script/Kode.gs`. Pembuat Jaitke tidak menerima atau menyimpan data penjahit.

- Kata sandi diolah di HP; yang disimpan hanya sidiknya.
- Foto draf ada di folder pribadi. Foto pindah ke folder yang bisa dilihat umum hanya selama modelnya terbit. Foto yang pernah terbit mungkin sudah disimpan orang lain.
- Data lokasi di foto dihapus sebelum diunggah.
- Penjahit bisa memakai nama aplikasinya sendiri. Nama Jaitke tetap tercantum di Tentang dan bagian bawah katalog.

## Mengembangkan

```bash
npm ci
npm run dev
npm test
npm run build && python3 uji/peramban.py   # uji alur lengkap, butuh playwright dan pillow
```

Semua uji memakai Google tiruan. Jika `Kode.gs` berubah dan tampilan membutuhkan versi barunya, naikkan `VERSI` di `Kode.gs` dan `VERSI_SKRIP_MINIMAL` di `src/konfigurasi.js`.

Pengumuman di lonceng ditulis di `meta/info.json`. Setiap pengumuman perlu `id` yang berbeda.

## Dukung proyek ini

Jaitke gratis dan tanpa iklan. Dukungan bisa lewat [Saweria](https://saweria.co/pixeldev).

## Lisensi

GPL-3.0-or-later dengan ketentuan atribusi pasal 7(b) di [NOTICE](NOTICE). Dibuat oleh musa-cmyk · Ruang Digital.

Huruf Bricolage Grotesque dan Instrument Sans memakai SIL Open Font License 1.1.
