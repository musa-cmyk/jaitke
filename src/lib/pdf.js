// Rekap uang sebagai PDF, disusun langsung di HP tanpa pustaka tambahan. Hurufnya Helvetica bawaan pembaca PDF.
import { rupiah } from './toko.js';
const L = 595, T = 842, TEPI = 48;
/* Lebar huruf Helvetica untuk karakter 32 sampai 126, dipakai untuk rata kanan dan memotong teks. */
const A = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const B = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
/* Huruf di luar Latin-1 (misalnya emoji) tidak ada di Helvetica, jadi disederhanakan. */
export const bersihkan = t => String(t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—−]/g, '-').replace(/…/g, '...').normalize('NFC').replace(/[^\x20-\x7E\xA1-\xFF]/gu, '').replace(/ {2,}/g, ' ').trim();
const lebar = (t, n, tebal) => [...t].reduce((a, c) => a + ((tebal ? B : A)[c.charCodeAt(0) - 32] ?? 556), 0) * n / 1000;
const potong = (t, n, maks) => { if (lebar(t, n) <= maks) return t; while (t && lebar(t + '...', n) > maks) t = t.slice(0, -1); return t.trimEnd() + '...'; };
export function pdfRekap({ nama, waktu, dibuat, rekap, catatan, namaBulan, tanggal }) {
  const hal = []; let isi, y;
  const warna = w => w.match(/\w\w/g).map(v => (parseInt(v, 16) / 255).toFixed(3)).join(' ');
  const teks = (t, x, o = {}) => { const { n = 10, tebal, w = '22305C', kanan, ty = y } = o, s = bersihkan(t); isi.push(`BT /F${tebal ? 2 : 1} ${n} Tf ${warna(w)} rg ${(kanan ? x - lebar(s, n, tebal) : x).toFixed(2)} ${(T - ty).toFixed(2)} Td (${s.replace(/[\\()]/g, '\\$&')}) Tj ET`); };
  const garis = (ty, w = 'DDD0B8', tebal = .7) => isi.push(`${warna(w)} RG ${tebal} w ${TEPI} ${(T - ty).toFixed(2)} m ${L - TEPI} ${(T - ty).toFixed(2)} l S`), halaman = () => { hal.push(isi = []); y = 62; };
  const minus = n => (n < 0 ? '-' : '') + rupiah(Math.abs(n));
  /* Kepala tabel diulang di setiap halaman. */
  const tabel = (judul, kepala, baris, kolom) => {
    const atas = lanjut => { teks(judul + (lanjut ? ' (lanjutan)' : ''), TEPI, { n: 13, tebal: 1 }); y += 22; kepala.forEach((k, i) => teks(k, kolom[i].x, { n: 9, w: '5B6789', kanan: kolom[i].kanan })); y += 7; garis(y, '22305C', 1); y += 15; };
    if (y > T - 150) halaman();
    atas();
    for (const b of baris) { if (y > T - 66) { halaman(); atas(true); } b.forEach((v, i) => teks(kolom[i].maks ? potong(bersihkan(v), 10, kolom[i].maks) : v, kolom[i].x, { kanan: kolom[i].kanan })); garis(y + 6); y += 19; }
    y += 20;
  };
  halaman();
  teks('Rekap uang', TEPI, { n: 24, tebal: 1 }); y += 22; teks(nama, TEPI, { n: 13, tebal: 1, w: '9A4316' }); y += 17; teks(waktu, TEPI, { n: 11, w: '5B6789' }); y += 22;
  isi.push(`${warna('F1E8D6')} rg ${TEPI} ${T - y - 62} ${L - TEPI * 2} 62 re f`);
  [['Uang masuk', rupiah(rekap.masuk)], ['Uang keluar', rupiah(rekap.keluar)], ['Uang bersih', minus(rekap.bersih)]].forEach(([j, v], i) => { const x = TEPI + 16 + i * 166; teks(j, x, { n: 9, w: '5B6789', ty: y + 22 }); teks(v, x, { n: 15, tebal: 1, ty: y + 44 }); });
  y += 96;
  const kanan = [330, 440, L - TEPI].map(x => ({ x, kanan: 1 })), ada = rekap.bulan.filter(b => b.ada);
  if (ada.length > 1) tabel('Per bulan', ['Bulan', 'Masuk', 'Keluar', 'Bersih'], ada.map(b => [namaBulan(b.b), rupiah(b.masuk), rupiah(b.keluar), minus(b.bersih)]), [{ x: TEPI }, ...kanan]);
  if (catatan.length) tabel('Semua catatan', ['Tanggal', 'Keterangan', 'Masuk', 'Keluar'], catatan.map(u => [tanggal(u.tanggal), u.ket || (u.jenis === 'masuk' ? 'Uang masuk' : 'Uang keluar'), u.jenis === 'masuk' ? rupiah(u.jumlah) : '', u.jenis === 'keluar' ? rupiah(u.jumlah) : '']), [{ x: TEPI }, { x: 140, maks: 200 }, { x: 445, kanan: 1 }, { x: L - TEPI, kanan: 1 }]);
  else teks('Tidak ada catatan di waktu ini.', TEPI);
  hal.forEach((h, i) => { isi = h; garis(T - 44); teks(`Dicatat sendiri oleh pemilik usaha dengan Jaitke. Dibuat ${dibuat}.`, TEPI, { n: 8, w: '5B6789', ty: T - 30 }); teks(`Halaman ${i + 1} dari ${hal.length}`, L - TEPI, { n: 8, w: '5B6789', ty: T - 30, kanan: 1 }); });
  /* Susunan berkas PDF. Semua karakter Latin-1, jadi satu karakter sama dengan satu bita. */
  const huruf = n => `<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`;
  const benda = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Count ${hal.length} /Kids [${hal.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}] >>`, huruf('Helvetica'), huruf('Helvetica-Bold'), `<< /Title (Rekap uang) /Producer (Jaitke) >>`];
  hal.forEach((h, i) => { const s = h.join('\n'); benda.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L} ${T}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + i * 2} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`); });
  let pdf = '%PDF-1.4\n'; const letak = benda.map((b, i) => { const p = pdf.length; pdf += `${i + 1} 0 obj\n${b}\nendobj\n`; return p; }), x = pdf.length;
  pdf += `xref\n0 ${benda.length + 1}\n0000000000 65535 f \n${letak.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${benda.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Uint8Array.from(pdf, c => c.charCodeAt(0));
}
