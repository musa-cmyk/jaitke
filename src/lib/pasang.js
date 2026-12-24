// Pemasangan di layar utama dan salinan aplikasi untuk dipakai tanpa internet.
let ajakan; const pendengar = new Set(), beri = () => pendengar.forEach(f => f());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakan = e; beri(); });
addEventListener('appinstalled', () => { ajakan = undefined; beri(); });
export const terpasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* Tombol hanya muncul bila browser memang bisa memasang langsung. */
export function tombolPasang(buat) {
  const t = buat(async () => { const a = ajakan; ajakan = undefined; await a?.prompt(); beri(); }), segarkan = () => { t.hidden = !ajakan || terpasang(); };
  pendengar.add(segarkan); segarkan(); return t;
}
export const simpanAplikasi = () => { if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}); };
