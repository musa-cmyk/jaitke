import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { idKatalog, rapikanWa, linkWa, namaTampil, ongkos, linkKatalog } from '../src/lib/toko.js';
import { ukuran } from '../src/lib/foto.js';
import { saring, banding, linkDukungan } from '../src/standar/lonceng.js';
import * as K from '../src/konfigurasi.js';
const KODE = 'AKfycb' + 'x'.repeat(40);
test('id katalog', () => { assert.equal(idKatalog(KODE), KODE); for (const t of ['https://jahat.id/aaaaaaaaaaaaaaaaaaaa', 'pendek', '', null]) assert.equal(idKatalog(t), null); });
test('nomor WA dirapikan', () => {
  for (const t of ['0812-3456-7890', '+62 812 3456 7890', '6281234567890', '81234567890', '+62 0812 3456 7890']) assert.equal(rapikanWa(t), '6281234567890');
  for (const t of ['', '0812', 'abc', '+60123456789']) assert.equal(rapikanWa(t), null);
});
test('pesan WA memuat nama model', () => { const u = new URL(linkWa('628123', 'Gamis & "Brokat"', linkKatalog(KODE, 'm-1'))); assert.match(u.searchParams.get('text'), /Gamis & "Brokat"/); assert.match(u.searchParams.get('text'), /#m=m-1/); });
test('nama tampilan dan ongkos', () => { assert.equal(namaTampil({ namaTampilan: 'Jahit Bu Siti' }), 'Jahit Bu Siti'); assert.equal(namaTampil({ namaTampilan: ' ' }), 'Jaitke'); assert.equal(namaTampil(null), 'Jaitke'); assert.equal(ongkos(1500000), 'Mulai Rp1.500.000'); assert.equal(ongkos(null), 'Tanya harga'); });
test('ukuran foto', () => { assert.deepEqual(ukuran(4000, 3000, 1280), [1280, 960]); assert.deepEqual(ukuran(300, 200, 1280), [300, 200]); });
test('lonceng: saring versi, urut, dan link aman', () => {
  const d = [{ id: 'a', title: 'a', date: '2026-01-01' }, { id: 'b', title: 'b', date: '2026-02-01', minVersion: '2.0.0' }, { id: 'c', title: 'c', date: '2025-01-01', pinned: true }, { id: 'd', title: 'd', maxVersion: '0.0.9' }];
  assert.deepEqual(saring(d, '1.0.0').map(x => x.id), ['c', 'a']); assert.deepEqual(saring(null, '1.0.0'), []); assert.ok(banding('1.0.10', '1.0.9') > 0);
  assert.equal(linkDukungan({ donation: { saweria: 'javascript:alert(1)' } }), K.SAWERIA); assert.equal(linkDukungan(null), K.SAWERIA);
});
test('berkas info selaras', () => {
  const i = JSON.parse(readFileSync('meta/info.json', 'utf8')); assert.equal(i.schema, 1); assert.equal(i.donation.saweria, K.SAWERIA);
  assert.equal(JSON.parse(readFileSync('package.json', 'utf8')).version, K.VERSI_APP); assert.ok(readFileSync('NOTICE', 'utf8').includes(K.ATRIBUSI));
});
test('ajakan dukungan: sekali setelah 20, tunda 30 hari, bisa dimatikan', async () => { const { perluAjak } = await import('../src/standar/tentang.js'); const H = 864e5; assert.deepEqual([perluAjak(19, null, 0), perluAjak(20, null, 0), perluAjak(25, 100 * H, 110 * H), perluAjak(25, 100 * H, 131 * H), perluAjak(99, 'selesai', 0)], [false, true, false, true, false]); });

test('nama animasi tidak boleh sama: yang belakangan menimpa yang lain', async () => {
  const { readFileSync, readdirSync } = await import('node:fs'), berkas = [...readdirSync('src/gaya').map(n => 'src/gaya/' + n), 'index.html', 'kelola/index.html', 'katalog/index.html'];
  const nama = berkas.flatMap(b => [...readFileSync(b, 'utf8').matchAll(/@keyframes\s+([\w-]+)/g)].map(x => x[1]));
  assert.ok(nama.length > 3); assert.deepEqual(nama.filter((n, i) => nama.indexOf(n) !== i), []);
});
