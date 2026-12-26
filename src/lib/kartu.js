// Potongan tampilan yang dipakai katalog dan ruang penjahit, supaya pratinjaunya sama persis.
import { h } from './dom.js';
import { tanda } from './tanda.js';
import { kutip, ongkosJasa } from './toko.js';
export function kartuUcapan(t, { foto, bawah, urutan = 0 } = {}) {
  return h('figure', { class: 'ucapan' }, h('blockquote', {}, h('span', { class: 'petik' }, '“'), kutip(t.isi), '”'),
    h('figcaption', {}, h('span', { class: `wajah kain-${urutan % 3}` }, foto || tanda('orang')), h('span', {}, h('strong', {}, t.nama), bawah)));
}
export const isiJasa = j => [h('span', { class: 'jasa-nama' }, j.nama), h('i', { class: 'titik', 'aria-hidden': 'true' }), h('b', {}, ongkosJasa(j)), j.ket && h('small', {}, j.ket)];
