import { JALUR_FOTO } from '../konfigurasi.js';
import { ambil } from './api.js';
export const ukuran = (l, t, maks) => { const s = Math.min(1, maks / Math.max(l, t)); return [Math.round(l * s), Math.round(t * s)]; };
// Menggambar ulang foto sekaligus membuang data lokasi dan info kamera.
export async function kecilkanFoto(berkas) {
  let g;
  try { g = await createImageBitmap(berkas, { imageOrientation: 'from-image' }); } catch { throw new Error('Foto ini tidak bisa dibaca. Coba simpan sebagai JPG dulu.'); }
  const buat = (maks, mutu) => {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    [c.width, c.height] = ukuran(g.width, g.height, maks);
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', mutu).split(',')[1];
  };
  const hasil = { besar: buat(1280, .82), kecil: buat(480, .78) };
  g.close();
  return hasil;
}
export const jadiData = isi => `data:image/jpeg;base64,${isi}`;
const JALUR = {
  lh3: (_, id, l) => `https://lh3.googleusercontent.com/d/${id}=w${l}`,
  drive: (_, id, l) => `https://drive.google.com/thumbnail?id=${id}&sz=w${l}`,
  skrip: async (kode, id) => jadiData((await ambil(kode, { aksi: 'foto', id })).isi)
};
export function pasangFoto(img, kode, id, lebar) {
  if (/^(data|blob):/.test(id)) { img.src = id; return img; }
  let i = 0;
  const coba = async () => {
    const j = JALUR_FOTO[i++];
    if (!j) { img.classList.add('gagal'); img.onerror = null; return; }
    try { img.src = await JALUR[j](kode, id, lebar); } catch { coba(); }
  };
  img.referrerPolicy = 'no-referrer'; img.onerror = coba; coba();
  return img;
}
