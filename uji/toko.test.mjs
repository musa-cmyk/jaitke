import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bacaKodeToko, rapikanWa, linkWa, namaTampil, ongkos, linkKatalog } from '../src/lib/toko.js';
import { panggil } from '../src/lib/api.js';
import { olahSandi } from '../src/lib/sandi.js';
import { ukuran } from '../src/lib/foto.js';
import { saring, banding, linkDukungan } from '../src/standar/lonceng.js';
import * as K from '../src/konfigurasi.js';
const KODE = 'AKfycb' + 'x'.repeat(40);
test('kode toko hanya dari alamat Google yang benar', () => {
  for (const t of [KODE, ` https://script.google.com/macros/s/${KODE}/exec `, `https://script.google.com/a/macros/sekolah.id/s/${KODE}/exec?x=1`]) assert.equal(bacaKodeToko(t), KODE);
  for (const t of ['https://contoh.com/exec', `https://script.google.com.jahat.id/macros/s/${KODE}/exec`, `https://script.google.com/macros/s/${KODE}/dev`, KODE + '/../x', '', null]) assert.equal(bacaKodeToko(t), null);
});
test('nomor WA dirapikan', () => {
  for (const t of ['0812-3456-7890', '+62 812 3456 7890', '6281234567890', '81234567890', '+62 0812 3456 7890']) assert.equal(rapikanWa(t), '6281234567890');
  for (const t of ['', '0812', 'abc', '+60123456789']) assert.equal(rapikanWa(t), null);
});
test('pesan WA memuat nama model', () => { const u = new URL(linkWa('628123', 'Gamis & "Brokat"', linkKatalog(KODE, 'm-1'))); assert.match(u.searchParams.get('text'), /Gamis & "Brokat"/); assert.match(u.searchParams.get('text'), /#m=m-1/); });
test('nama tampilan dan ongkos', () => { assert.equal(namaTampil({ namaTampilan: 'Jahit Bu Siti' }), 'Jahit Bu Siti'); assert.equal(namaTampil({ namaTampilan: ' ' }), 'Jaitke'); assert.equal(namaTampil(null), 'Jaitke'); assert.equal(ongkos(1500000), 'Mulai Rp1.500.000'); assert.equal(ongkos(null), 'Tanya harga'); });
test('balasan bukan JSON memberi pesan alamat', async t => { t.mock.method(globalThis, 'fetch', async () => new Response('<html>')); await assert.rejects(panggil(KODE, 'masuk'), { kode: 'ALAMAT', message: 'Alamat skrip belum benar atau belum diterbitkan.' }); });
test('sambungan putus memberi pesan internet', async t => { t.mock.method(globalThis, 'fetch', async () => { throw new TypeError(); }); await assert.rejects(panggil(KODE, 'masuk'), { kode: 'SAMBUNGAN' }); });
test('olahan kata sandi tetap dan berbeda per garam', async () => { const a = await olahSandi('rahasia-1', 'g1', 1000); assert.match(a, /^[0-9a-f]{64}$/); assert.equal(a, await olahSandi('rahasia-1', 'g1', 1000)); assert.notEqual(a, await olahSandi('rahasia-1', 'g2', 1000)); });
test('ukuran foto', () => { assert.deepEqual(ukuran(4000, 3000, 1280), [1280, 960]); assert.deepEqual(ukuran(300, 200, 1280), [300, 200]); });
test('lonceng: saring versi, urut, dan link aman', () => {
  const d = [{ id: 'a', title: 'a', date: '2026-01-01' }, { id: 'b', title: 'b', date: '2026-02-01', minVersion: '2.0.0' }, { id: 'c', title: 'c', date: '2025-01-01', pinned: true }, { id: 'd', title: 'd', maxVersion: '0.0.9' }];
  assert.deepEqual(saring(d, '1.0.0').map(x => x.id), ['c', 'a']); assert.deepEqual(saring(null, '1.0.0'), []); assert.ok(banding('1.0.10', '1.0.9') > 0);
  assert.equal(linkDukungan({ donation: { saweria: 'javascript:alert(1)' } }), K.SAWERIA); assert.equal(linkDukungan(null), K.SAWERIA);
});
test('versi skrip dan berkas info selaras', () => {
  const v = Number(readFileSync('apps-script/Kode.gs', 'utf8').match(/var VERSI = (\d+)/)[1]); assert.ok(v >= K.VERSI_SKRIP_MINIMAL);
  const i = JSON.parse(readFileSync('meta/info.json', 'utf8')); assert.equal(i.schema, 1); assert.equal(i.donation.saweria, K.SAWERIA);
  assert.equal(JSON.parse(readFileSync('package.json', 'utf8')).version, K.VERSI_APP); assert.ok(readFileSync('NOTICE', 'utf8').includes(K.ATRIBUSI));
});
