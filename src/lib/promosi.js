// Gambar promosi dibuat di HP penjahit dengan kanvas. Tidak ada foto yang dikirim ke tempat lain.
import qrcode from 'qrcode-generator';
import { namaTampil, ongkos } from './toko.js';
const D = import.meta.env?.BASE_URL, W = 1080, TEPI = 80, LEBAR = W - TEPI * 2, KOTAK_QR = 270;
export const UKURAN = { status: { t: 1920, atas: 180, foto: 1130 }, feed: { t: 1350, atas: 96, foto: 690 } };
const WARNA = { terang: { latar: '#FBF6EC', teks: '#22305C', redup: '#5B6789', aksen: '#9A4316', kain: '#F1E8D6', logo: 'jaitke-tulisan.svg' }, gelap: { latar: '#22305C', teks: '#FBF6EC', redup: '#C9CFE0', aksen: '#EE9A5D', kain: '#2E3E70', logo: 'jaitke-logo-gelap.svg' } };
export const waRapi = wa => ('0' + String(wa).slice(2)).replace(/(\d{4})(?=\d)/g, '$1-');
/* Memecah teks menjadi beberapa baris; yang tidak muat diberi titik-titik. */
export function pecah(teks, ukur, lebar, maks) {
  const potong = s => { if (ukur(s) <= lebar) return s; const k = [...s]; while (k.length > 1 && ukur(k.join('').trimEnd() + '…') > lebar) k.pop(); return k.join('').trimEnd() + '…'; };
  const kata = teks.split(/\s+/), baris = [];
  while (kata.length && baris.length < maks - 1) { let b = kata.shift(); while (kata.length && ukur(`${b} ${kata[0]}`) <= lebar) b += ' ' + kata.shift(); baris.push(potong(b)); }
  if (kata.length) baris.push(potong(kata.join(' ')));
  return baris;
}
const muat = src => new Promise((ya, tidak) => { const g = new Image(); g.onload = () => ya(g); g.onerror = () => tidak(new Error('Gambar belum bisa dimuat. Periksa internet Anda, lalu coba lagi.')); g.src = src; });
export async function gambarPromosi({ foto, model, profil, link, ukuran, warna }) {
  const U = UKURAN[ukuran], C = WARNA[warna], k = document.createElement('canvas'), x = k.getContext('2d'), tebal = n => `800 ${n}px "Bricolage Grotesque", sans-serif`, biasa = (n, b = 400) => `${b} ${n}px "Instrument Sans", sans-serif`;
  const [img, logo] = await Promise.all([createImageBitmap(foto), muat(D + C.logo), document.fonts.load(tebal(40)), document.fonts.load(biasa(30)), document.fonts.load(biasa(30, 600))]);
  k.width = W; k.height = U.t; x.fillStyle = C.latar; x.fillRect(0, 0, W, U.t); x.textBaseline = 'alphabetic';
  const tulis = (t, px, py, huruf, w) => { x.font = huruf; x.fillStyle = w; x.fillText(t, px, py); }, ukur = huruf => t => { x.font = huruf; return x.measureText(t).width; };
  /* Nama usaha */
  const daerah = profil.daerah ? pecah(profil.daerah, ukur(biasa(32)), 340, 1)[0] : '', sisa = LEBAR - (daerah ? ukur(biasa(32))(daerah) + 40 : 0), nama = namaTampil(profil);
  let n = 60; while (n > 36 && ukur(tebal(n))(nama) > sisa) n -= 2;
  tulis(pecah(nama, ukur(tebal(n)), sisa, 1)[0], TEPI, U.atas, tebal(n), C.teks);
  if (daerah) { x.textAlign = 'right'; tulis(daerah, W - TEPI, U.atas, biasa(32), C.redup); x.textAlign = 'left'; }
  x.strokeStyle = '#C8612B'; x.lineWidth = 6; x.setLineDash([28, 20]); x.beginPath(); x.moveTo(0, U.atas + 40); x.lineTo(W, U.atas + 40); x.stroke(); x.setLineDash([]);
  /* Foto memenuhi kotak bila yang terpotong sedikit; selain itu ditampilkan utuh. */
  const fy = U.atas + 80, rf = img.width / img.height, rk = LEBAR / U.foto, penuh = Math.min(rf, rk) / Math.max(rf, rk) > .88, s = (penuh ? Math.max : Math.min)(LEBAR / img.width, U.foto / img.height), fw = img.width * s, fh = img.height * s;
  x.save(); x.beginPath(); x.roundRect(TEPI, fy, LEBAR, U.foto, 28); x.clip(); x.fillStyle = C.kain; x.fillRect(TEPI, fy, LEBAR, U.foto); x.imageSmoothingQuality = 'high'; x.drawImage(img, TEPI + (LEBAR - fw) / 2, fy + (U.foto - fh) / 2, fw, fh); x.restore(); img.close();
  /* Keterangan dan QR */
  const ty = fy + U.foto + 44, lt = LEBAR - KOTAK_QR - 40; let y = ty + 50;
  for (const b of pecah(model.nama, ukur(tebal(58)), lt, 2)) { tulis(b, TEPI, y, tebal(58), C.teks); y += 64; }
  tulis(ongkos(model.ongkosMulai), TEPI, y + 2, biasa(42, 600), C.aksen); y += 66;
  tulis('Pesan lewat WhatsApp', TEPI, y, biasa(30), C.redup); tulis(waRapi(profil.wa), TEPI, y + 46, biasa(42, 600), C.teks);
  const q = qrcode(0, 'L'); q.addData(link); q.make();
  const m = q.getModuleCount(), p = Math.floor(KOTAK_QR / (m + 6)), qx = W - TEPI - KOTAK_QR, geser = (KOTAK_QR - p * m) / 2;
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(qx, ty, KOTAK_QR, KOTAK_QR, 16); x.fill(); x.fillStyle = '#16204A';
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (q.isDark(i, j)) x.fillRect(Math.round(qx + geser) + j * p, Math.round(ty + geser) + i * p, p, p);
  x.textAlign = 'center'; tulis('Pindai untuk melihat', qx + KOTAK_QR / 2, ty + KOTAK_QR + 36, biasa(25), C.redup); x.textAlign = 'left';
  /* Nama asli aplikasi */
  const lh = warna === 'gelap' ? 74 : 50, lw = lh * logo.naturalWidth / logo.naturalHeight, by = ty + KOTAK_QR + 62; x.font = biasa(26); const td = 'didukung', tw = x.measureText(td).width;
  x.drawImage(logo, W - TEPI - lw + (warna === 'gelap' ? 14 : 0), by, lw, lh); tulis(td, W - TEPI - lw - tw - (warna === 'gelap' ? -4 : 12), by + (warna === 'gelap' ? 46 : 36), biasa(26), C.redup);
  const isi = await new Promise(ya => k.toBlob(ya, 'image/jpeg', .92));
  if (!isi) throw new Error('Gambar belum bisa dibuat di HP ini.');
  return new File([isi], `promosi-${ukuran}.jpg`, { type: 'image/jpeg' });
}
