// Salinan kecil foto di HP penjahit, supaya draf dan Sampah tetap bergambar tanpa menunggu sambungan Google.
let bukaan;
const db = () => bukaan ??= new Promise((ya, tidak) => {
  const r = indexedDB.open('jaitke-foto', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('foto');
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); bukaan = undefined; }; ya(r.result); };
  r.onerror = () => tidak(r.error);
});
/* Penyimpanan bisa penuh atau dimatikan peramban; foto tetap bisa diambil dari Drive. */
const kerja = async (cara, isi) => { try { const d = await db(); return await new Promise((ya, tidak) => { const t = d.transaction('foto', cara), q = isi(t.objectStore('foto')); t.oncomplete = () => ya(q?.result); t.onerror = t.onabort = () => tidak(t.error); }); } catch { return undefined; } };
export const ambilFoto = id => kerja('readonly', s => s.get(id));
export const simpanFoto = (id, berkas) => kerja('readwrite', s => s.put(berkas, id));
export const kosongkanFoto = () => kerja('readwrite', s => s.clear());
export async function rapikanFoto(dipakai) { const ada = await kerja('readonly', s => s.getAllKeys()) ?? [], buang = ada.filter(id => !dipakai.has(id)); if (buang.length) await kerja('readwrite', s => { buang.forEach(id => s.delete(id)); }); }
