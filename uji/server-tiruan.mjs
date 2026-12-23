// Menjalankan Kode.gs dengan Google tiruan untuk mencoba aplikasi tanpa akun Google: node uji/server-tiruan.mjs
import http from 'node:http';
import { buatGoogle } from './google-tiruan.mjs';
const g = buatGoogle(); g.skrip.siapkan();
let tunda = 0;
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); let b = '';
  q.on('data', d => b += d).on('end', () => setTimeout(() => {
    r.setHeader('access-control-allow-origin', '*');
    if (u.pathname === '/kode') return r.end(g.skrip.buatKodePemasangan());
    if (u.pathname === '/tunda') { tunda = Number(u.searchParams.get('ms')); return r.end('ok'); }
    if (u.pathname === '/isi') return r.end(JSON.stringify({ model: g.lembar.model?.length - 1, foto: g.lembar.foto?.length - 1 }));
    if (u.pathname === '/foto') { const f = g.berkas[u.searchParams.get('id')]; const umum = f && g.folder[f.folder].umum; r.writeHead(umum ? 200 : 403, { 'content-type': 'image/jpeg' }); return r.end(umum ? f.isi : ''); }
    r.setHeader('content-type', 'application/json');
    r.end(JSON.stringify(q.method === 'POST' ? g.post({ mentah: b }) : g.get(Object.fromEntries(u.searchParams))));
  }, tunda));
}).listen(8124, () => console.log('siap'));
