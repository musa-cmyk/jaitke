import { defineConfig } from 'vite';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DASAR } from './src/konfigurasi.js';
const hal = p => resolve(import.meta.dirname, p);
/* Daftar berkas untuk dipakai tanpa internet dibuat dari hasil build, jadi selalu cocok dengan versinya. */
const luring = { name: 'jaitke-luring', apply: 'build', writeBundle({ dir }) {
  const html = readFileSync(join(dir, 'kelola/index.html'), 'utf8'), semua = readdirSync(join(dir, 'assets')), perlu = new Set([...html.matchAll(/assets\/([\w.-]+)/g)].map(m => m[1]));
  /* Skrip dan gaya yang dipanggil oleh berkas lain ikut dihitung. */
  for (const n of perlu) if (/\.(js|css)$/.test(n)) { const s = readFileSync(join(dir, 'assets', n), 'utf8'); semua.filter(x => s.includes(x) && !(x.endsWith('.woff2') && !/latin-(?!ext)/.test(x)) && !x.endsWith('.woff')).forEach(x => perlu.add(x)); }
  const berkas = ['kelola/', ...[...perlu].map(n => 'assets/' + n), 'jaitke-logo.svg', 'jaitke-tulisan.svg', 'google-g.svg', 'qr-dukung.svg', 'qr-jaitke.svg', 'ikon/jaitke-ikon.svg', 'manifest.webmanifest'];
  const versi = createHash('sha256').update(html + berkas.join()).digest('hex').slice(0, 10);
  writeFileSync(join(dir, 'sw.js'), readFileSync(hal('src/sw.js'), 'utf8').replace('__VERSI__', versi).replace('__BERKAS__', JSON.stringify(berkas)).replace('__DASAR__', DASAR));
} };
export default defineConfig({ base: DASAR, plugins: [luring], build: { target: 'es2022', assetsInlineLimit: 0, modulePreload: { polyfill: false }, rollupOptions: { input: { beranda: hal('index.html'), katalog: hal('katalog/index.html'), kelola: hal('kelola/index.html'), panduan: hal('panduan/index.html'), privasi: hal('privasi/index.html') } } } });
