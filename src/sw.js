// Membuat ruang penjahit tetap bisa dibuka tanpa internet. Hanya menyimpan berkas aplikasi; data dan foto penjahit tidak lewat sini.
const NAMA = 'jaitke-__VERSI__', BERKAS = __BERKAS__, DASAR = '__DASAR__', RUANG = DASAR + 'kelola/';
self.addEventListener('install', e => e.waitUntil(caches.open(NAMA).then(c => c.addAll(BERKAS.map(b => new Request(DASAR + b, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('jaitke-') && n !== NAMA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
/* Halaman selalu diambil yang terbaru dulu; salinan dipakai bila tidak ada internet atau sinyal terlalu lambat. */
async function ruang(permintaan) {
  const baru = fetch(permintaan, { cache: 'no-cache' }), ada = await caches.match(RUANG);
  if (!ada) return baru;
  return Promise.race([baru.catch(() => ada), new Promise(ya => setTimeout(() => ya(ada), 4000))]);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(DASAR)) return;
  if (e.request.mode === 'navigate') { if (u.pathname === RUANG) e.respondWith(ruang(e.request)); return; }
  if (BERKAS.includes(u.pathname.slice(DASAR.length))) e.respondWith(caches.match(u.pathname).then(r => r ?? fetch(e.request)));
});
