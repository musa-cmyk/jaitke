// Google Drive tiruan lewat HTTP untuk uji peramban.
import http from 'node:http';
import { buatDrive } from './drive-tiruan.mjs';
const g = buatDrive(); for (const n of ['siti', 'budi']) g.akun(n);
let tunda = 0;
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), b = []; q.on('data', d => b.push(d)).on('end', () => setTimeout(async () => {
    if (u.pathname === '/tunda') { tunda = Number(u.searchParams.get('ms')); return r.end('ok'); }
    if (u.pathname === '/habis') { g.tanda = {}; return r.end('ok'); }
    if (u.pathname === '/pulih') { for (const n of ['siti', 'budi']) g.akun(n); return r.end('ok'); }
    if (u.pathname === '/isi') return r.end(JSON.stringify(g.milik(u.searchParams.get('akun')).map(f => ({ id: f.id, nama: f.name, jenis: f.appProperties.jenis, umum: g.umum(f.id) }))));
    if (u.pathname === '/umum') { const f = g.berkas[u.searchParams.get('id')], ya = g.umum(f?.id); r.writeHead(ya ? 200 : 403, { 'content-type': 'image/jpeg' }); return r.end(ya ? f.isi : ''); }
    const badan = Buffer.concat(b), h = {}; for (const k of ['authorization', 'content-type']) if (q.headers[k]) h[k] = q.headers[k];
    const x = await g.tangani('https://www.googleapis.com' + q.url, { method: q.method, headers: h, body: badan.length ? badan : undefined });
    r.writeHead(x.status, { 'content-type': x.headers.get('content-type') }); r.end(Buffer.from(await x.arrayBuffer()));
  }, tunda));
}).listen(8124, () => console.log('siap'));
