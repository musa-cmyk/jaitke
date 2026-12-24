// Membagikan atau menyimpan berkas yang dibuat di HP. Berkasnya harus sudah jadi sebelum tombol ditekan.
import { h } from './dom.js';
import { tanda } from './tanda.js';
export function simpanBerkas(berkas) { const a = h('a', { href: URL.createObjectURL(berkas), download: berkas.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
export const bisaBagi = berkas => !!navigator.canShare?.({ files: [berkas] });
export async function bagiBerkas(berkas, text) { try { await navigator.share({ files: [berkas], ...(text && { text }) }); } catch (e) { if (e.name !== 'AbortError') simpanBerkas(berkas); } }
/* ambil() mengembalikan berkas yang sedang tampil. */
export const tombolBerkas = (ambil, benda, teks) => [bisaBagi(ambil()) && h('button', { class: 'tombol penuh', type: 'button', onclick: () => bagiBerkas(ambil(), teks) }, tanda('bagikan'), `Bagikan ${benda}`),
  h('button', { class: bisaBagi(ambil()) ? 'tombol tipis penuh' : 'tombol penuh', type: 'button', onclick: () => simpanBerkas(ambil()) }, tanda('masuk'), `Simpan ${benda}`)];
