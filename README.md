<p align="center"><img src="docs/gambar/banner.webp" alt="Jaitke, etalase dan catatan uang untuk penjahit, dengan tampilan katalog dan catatan uang di HP" width="100%"></p>

<p align="center">
<a href="https://musa-cmyk.github.io/jaitke/kelola/"><img src="docs/gambar/tombol-buka.webp" alt="Buka aplikasi" height="52"></a>
<a href="https://musa-cmyk.github.io/jaitke/kelola/?contoh=1"><img src="docs/gambar/tombol-contoh.webp" alt="Lihat ruang contoh" height="52"></a>
</p>

# Jaitke

Penjahit memajang hasil jahitan, membagikan satu link, lalu pelanggan bertanya lewat WhatsApp. Uang masuk dan keluar dicatat di tempat yang sama, dan semua data tersimpan di Google Drive milik penjahit. Gratis, tanpa iklan, dan tidak perlu memasang apa pun.

*Jaitke* berasal dari bahasa Jawa, artinya "minta dijahitkan". Dibuat oleh musa-cmyk · Ruang Digital.

[Contoh katalog](https://musa-cmyk.github.io/jaitke/katalog/?t=contoh) · [Panduan bergambar](https://musa-cmyk.github.io/jaitke/panduan/) · Versi 0.9.1, masih uji coba

## Cara pakai

<table>
<tr>
<td width="25%" valign="top"><img src="docs/gambar/layar-profil.webp" alt="Halaman isian profil usaha"><br><b>1. Isi profil</b><br>Masuk dengan Google, lalu tulis nama usaha dan nomor WhatsApp.</td>
<td width="25%" valign="top"><img src="docs/gambar/layar-model.webp" alt="Daftar model jahitan"><br><b>2. Pajang model</b><br>Tambah foto, nama, dan ongkos, lalu terbitkan.</td>
<td width="25%" valign="top"><img src="docs/gambar/layar-katalog.webp" alt="Katalog yang dilihat pelanggan"><br><b>3. Bagikan link</b><br>Pelanggan melihat katalog tanpa masuk akun.</td>
<td width="25%" valign="top"><img src="docs/gambar/layar-uang.webp" alt="Halaman catatan uang"><br><b>4. Catat uang</b><br>Tulis uang masuk dan keluar. Uang bersihnya dihitung.</td>
</tr>
</table>

## Tampilan lain

<table>
<tr>
<td width="25%" valign="top"><img src="docs/gambar/layar-jasa.webp" alt="Daftar jasa kecil beserta ongkosnya"><br><b>Jasa kecil</b><br>Pekerjaan ringan dengan ongkosnya.</td>
<td width="25%" valign="top"><img src="docs/gambar/layar-ucapan.webp" alt="Kartu ucapan pelanggan"><br><b>Kata pelanggan</b><br>Kartu ucapan dengan foto atau ikon.</td>
<td width="25%" valign="top"><img src="docs/gambar/layar-riwayat.webp" alt="Riwayat uang yang dilipat per hari"><br><b>Riwayat</b><br>Dilipat per hari dan bisa dicari.</td>
<td width="25%" valign="top"><img src="docs/gambar/layar-rekap.webp" alt="Grafik dan rekap uang"><br><b>Rekap</b><br>Grafik, rekap setahun, dan PDF.</td>
</tr>
</table>

<p align="center"><img src="docs/gambar/laptop-katalog.webp" alt="Katalog dibuka di laptop" width="80%"></p>

Semua nama, foto, dan angka di gambar adalah contoh karangan.

## Yang bisa dilakukan

- Katalog model dengan kategori, ongkos, dan jumlah pesanan
- Daftar jasa kecil, dan tombol bertanya untuk jahitan khusus
- Kata pelanggan dengan foto profil atas izin pelanggan
- Catatan uang yang tetap bisa ditulis tanpa internet
- Rekap uang 6 bulan, setahun, atau tanggal pilihan, bisa dijadikan PDF
- Gambar promosi untuk status WhatsApp dan Instagram, lengkap dengan QR
- Nama aplikasi bisa diganti dengan nama usaha sendiri

Isinya sengaja sederhana. Rincian pesanan dan ukuran badan dibicarakan lewat WhatsApp.

## Memasang di HP

Buka [ruang penjahit](https://musa-cmyk.github.io/jaitke/kelola/), lalu tambahkan ke layar utama. Langkahnya ada di [panduan bergambar](https://musa-cmyk.github.io/jaitke/panduan/#pasang).

<details>
<summary><b>Cara kerja dan keamanan data</b></summary>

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
- **Kata pelanggan** ditulis ulang oleh penjahit atas izin pelanggan, boleh dengan foto profil. Katalog mencantumkan keterangan itu. Foto yang dilepas dipindah ke Sampah Google Drive.
- **Jasa kecil** ditulis penjahit beserta ongkosnya. Pesanan khusus ditanyakan lewat WhatsApp.
- **Simpan cepat.** Penyimpanan selesai setelah data utama tertulis. Katalog menyusul di belakang layar dan dicoba lagi bila gagal. Foto mulai diunggah begitu dipilih.
- **Ruang contoh** berjalan di ingatan browser. Tidak ada yang dikirim ke Google.
- **Tanpa internet.** Ruang penjahit tetap terbuka setelah pernah dibuka sekali. Catatan uang disimpan di HP, lalu dikirim setelah tersambung ke Google. Menyimpan model dan foto tetap membutuhkan internet.
- **Salinan Sheet.** Daftar model dan catatan uang disalin ke dua Google Sheet supaya mudah dibaca. Mengubah Sheet itu tidak mengubah isi aplikasi.
- **Nama sendiri.** Judul memakai nama pilihan penjahit. Nama Jaitke tetap tercantum di Tentang dan bagian bawah katalog.

</details>

<details>
<summary><b>Memasang di alamat sendiri (untuk pengembang)</b></summary>

Penjahit tidak perlu langkah ini. Ini hanya untuk pengembang yang menerbitkan salinannya sendiri.

1. Buat proyek di [Google Cloud Console](https://console.cloud.google.com/). **Jangan tautkan akun penagihan.** Mode standar Drive API tidak membutuhkannya.
2. Aktifkan **Google Drive API**.
3. Di **Google Auth Platform**, isi nama aplikasi, pilih audiens **Eksternal**, tambahkan izin `.../auth/drive.file`, lalu terbitkan ke produksi.
4. Buat **ID klien** jenis Aplikasi web dengan asal JavaScript alamat situs Anda, tanpa jalur di belakangnya.
5. Buat **kunci API**, batasi ke alamat situs Anda dan hanya ke Google Drive API.
6. Isi `ID_KLIEN`, `KUNCI_API`, `DASAR`, `ALAMAT`, dan `REPO` di `src/konfigurasi.js`. Rahasia klien (client secret) tidak dipakai dan jangan pernah dimasukkan ke repo.

</details>

<details>
<summary><b>Mengembangkan</b></summary>

```bash
npm ci
npm run dev
npm test
npm run build && python3 uji/peramban.py   # uji alur lengkap, butuh playwright dan pillow
```

Gambar panduan diambil dari tampilan aplikasi. Setelah tampilannya berubah, perbarui dengan `python3 uji/gambar-panduan.py` dan gambar README dengan `python3 uji/gambar-readme.py`.

Semua uji memakai Google Drive tiruan dengan beberapa akun.

Pengumuman di lonceng ditulis di `meta/info.json`. Setiap pengumuman perlu `id` yang berbeda.

</details>

## Dukung proyek ini

Jaitke gratis dan tanpa iklan. Dukungan bisa lewat [Saweria](https://saweria.co/pixeldev).

## Lisensi

GPL-3.0-or-later dengan ketentuan atribusi pasal 7(b) di [NOTICE](NOTICE). Dibuat oleh musa-cmyk · Ruang Digital.

QR dibuat dengan [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT). Huruf Bricolage Grotesque dan Instrument Sans memakai SIL Open Font License 1.1.
