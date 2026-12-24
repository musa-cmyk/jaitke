# Jaitke

Etalase dan catatan uang untuk penjahit. *Jaitke* berasal dari bahasa Jawa, artinya "minta dijahitkan".

- **Situs:** https://musa-cmyk.github.io/jaitke/
- **Contoh katalog:** https://musa-cmyk.github.io/jaitke/katalog/?t=contoh
- **Ruang penjahit:** https://musa-cmyk.github.io/jaitke/kelola/
- **Panduan bergambar:** https://musa-cmyk.github.io/jaitke/panduan/

Penjahit memajang model, membagikan satu link, lalu pelanggan bertanya lewat WhatsApp. Pelanggan tidak perlu memasang aplikasi atau masuk akun.

## Status

Versi 0.8.0, masih uji coba. Isinya sengaja sederhana: memajang karya jahitan dan mencatat uang hasil jasa. Pesanan dan ukuran badan tidak termasuk.

## Cara kerja

Penjahit cukup menekan "Masuk dengan Google". Jaitke membuat folder di Google Drive miliknya dan menyimpan semua data di sana. Tidak ada server Jaitke.

- **Setiap akun terpisah.** Satu akun Google memiliki satu folder, satu katalog, dan satu link. Penjahit lain tidak memiliki izin ke sana.
- **Izin terbatas.** Jaitke memakai izin `drive.file`: hanya berkas yang dibuatnya sendiri.
- **Yang publik hanya katalog.** Foto dipindah ke folder umum hanya selama modelnya terbit. Foto yang pernah terbit mungkin sudah disimpan orang lain.
- **Bagikan aplikasi.** Ikon di bagian atas ruang penjahit mengirim alamat Jaitke atau menampilkan QR. Akun dan data pengguna tidak ikut terkirim. Alamatnya tetap dan selalu membuka versi terbaru.
- **Data lokasi di foto dihapus** sebelum diunggah.
- **Sampah 30 hari.** Model yang dihapus bisa dipulihkan selama 30 hari dan sisa harinya terlihat. Setelah itu datanya dihapus saat aplikasi tersambung ke Google, dan fotonya dipindah ke Sampah Google Drive.
- **Jumlah pesanan diisi penjahit.** Pesanan berlangsung di WhatsApp, jadi angka "Dipesan" di katalog bukan penilaian dari pelanggan.
- **Riwayat uang** dilipat per hari, bisa disaring dan dicari di semua bulan.
- **Rekap uang** untuk 6 bulan, satu tahun, atau rentang tanggal pilihan, bisa dijadikan PDF.
- **Gambar promosi** ukuran status WhatsApp dan Instagram, lengkap dengan ongkos dan QR model. Dibuat di HP penjahit.
- **Kata pelanggan** ditulis ulang oleh penjahit atas izin pelanggan. Katalog mencantumkan keterangan itu.
- **Tanpa internet.** Ruang penjahit tetap terbuka setelah pernah dibuka sekali. Catatan uang disimpan di HP, lalu dikirim setelah tersambung ke Google. Menyimpan model dan foto tetap membutuhkan internet.
- **Salinan Sheet.** Daftar model dan catatan uang disalin ke dua Google Sheet supaya mudah dibaca. Mengubah Sheet itu tidak mengubah isi aplikasi.
- **Nama sendiri.** Judul memakai nama pilihan penjahit. Nama Jaitke tetap tercantum di Tentang dan bagian bawah katalog.

## Memasang di alamat sendiri

Penjahit tidak perlu langkah ini. Ini hanya untuk pengembang yang menerbitkan salinannya sendiri.

1. Buat proyek di [Google Cloud Console](https://console.cloud.google.com/). **Jangan tautkan akun penagihan.** Mode standar Drive API tidak membutuhkannya.
2. Aktifkan **Google Drive API**.
3. Di **Google Auth Platform**, isi nama aplikasi, pilih audiens **Eksternal**, tambahkan izin `.../auth/drive.file`, lalu terbitkan ke produksi.
4. Buat **ID klien** jenis Aplikasi web dengan asal JavaScript alamat situs Anda, tanpa jalur di belakangnya.
5. Buat **kunci API**, batasi ke alamat situs Anda dan hanya ke Google Drive API.
6. Isi `ID_KLIEN`, `KUNCI_API`, `DASAR`, `ALAMAT`, dan `REPO` di `src/konfigurasi.js`. Rahasia klien (client secret) tidak dipakai dan jangan pernah dimasukkan ke repo.

## Mengembangkan

```bash
npm ci
npm run dev
npm test
npm run build && python3 uji/peramban.py   # uji alur lengkap, butuh playwright dan pillow
```

Gambar panduan diambil dari tampilan aplikasi. Perbarui dengan `python3 uji/gambar-panduan.py` setelah tampilannya berubah.

Semua uji memakai Google Drive tiruan dengan beberapa akun.

Pengumuman di lonceng ditulis di `meta/info.json`. Setiap pengumuman perlu `id` yang berbeda.

## Dukung proyek ini

Jaitke gratis dan tanpa iklan. Dukungan bisa lewat [Saweria](https://saweria.co/pixeldev).

## Lisensi

GPL-3.0-or-later dengan ketentuan atribusi pasal 7(b) di [NOTICE](NOTICE). Dibuat oleh musa-cmyk · Ruang Digital.

QR dibuat dengan [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT). Huruf Bricolage Grotesque dan Instrument Sans memakai SIL Open Font License 1.1.
