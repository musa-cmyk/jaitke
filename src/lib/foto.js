import { alamatUmum } from './google.js';
export const ukuran = (l, t, maks) => { const s = Math.min(1, maks / Math.max(l, t)); return [Math.round(l * s), Math.round(t * s)]; };
// Menggambar ulang foto sekaligus membuang data lokasi dan info kamera.
export async function kecilkanFoto(berkas, persegi) {
  let g;
  try { g = await createImageBitmap(berkas, { imageOrientation: 'from-image' }); } catch { throw new Error('Foto ini tidak bisa dibaca. Coba simpan sebagai JPG dulu.'); }
  const buat = (maks, mutu) => new Promise((ya, tidak) => {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    /* Foto profil dipotong persegi, agak ke atas supaya wajahnya ikut dan latar di sekitarnya tidak tersimpan. */
    const s = Math.min(g.width, g.height), [sx, sy, sl, st] = persegi ? [(g.width - s) / 2, (g.height - s) * .3, s, s] : [0, 0, g.width, g.height];
    [c.width, c.height] = ukuran(sl, st, maks);
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(g, sx, sy, sl, st, 0, 0, c.width, c.height);
    c.toBlob(b => b ? ya(b) : tidak(new Error('Foto ini terlalu besar untuk HP Anda. Coba foto lain.')), 'image/jpeg', mutu);
  });
  try { const [besar, kecil] = await Promise.all(persegi ? [buat(480, .82), buat(160, .82)] : [buat(1280, .82), buat(480, .78)]); return { besar, kecil }; } finally { g.close(); }
}
const alamat = new WeakMap();
export const alamatBlob = b => { if (!alamat.has(b)) alamat.set(b, URL.createObjectURL(b)); return alamat.get(b); };
const JALUR = [(id, l) => `https://lh3.googleusercontent.com/d/${id}=w${l}`, (id, l) => `https://drive.google.com/thumbnail?id=${id}&sz=w${l}`, id => alamatUmum(id)];
/* Jalur berikutnya dipakai jika yang sebelumnya gagal. Kunci API membutuhkan alamat situs, jadi hanya jalur terakhir yang mengirimnya. */
export function pasangFoto(img, id, lebar) {
  if (/^(data|blob):/.test(id)) { img.src = id; return img; }
  let i = 0;
  const coba = () => {
    if (i === JALUR.length) { img.onerror = null; img.classList.add('gagal'); return; }
    img.referrerPolicy = i === JALUR.length - 1 ? 'origin' : 'no-referrer'; img.src = JALUR[i++](id, lebar);
  };
  img.onerror = coba; coba();
  return img;
}
