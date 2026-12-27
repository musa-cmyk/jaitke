// Semua teks dipasang sebagai teks biasa, tidak pernah sebagai HTML.
import { PEMBUAT, SITUS_PEMBUAT } from '../konfigurasi.js';
export function h(tag, sifat, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(sifat ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...anak.flat().filter(a => a !== null && a !== undefined && a !== false));
  return e;
}
/** "musa-cmyk · Ruang Digital"; Ruang Digital membuka situs pembuatnya. */
export const pembuat = (awal = 'by ') => [`${awal}${PEMBUAT} · `, h('a', { href: SITUS_PEMBUAT, target: '_blank', rel: 'noopener' }, 'Ruang Digital')];
export const isi = (wadah, ...anak) => { wadah.replaceChildren(...anak.flat().filter(Boolean)); return wadah; };
export const simpanan = {
  ambil(k) { try { return JSON.parse(localStorage.getItem('jaitke:' + k)); } catch { return null; } },
  simpan(k, v) { try { localStorage.setItem('jaitke:' + k, JSON.stringify(v)); } catch { this.hapus(k); } },
  hapus(k) { try { localStorage.removeItem('jaitke:' + k); } catch { /* sama */ } }
};
export function kabar(teks) {
  document.querySelector('.kabar')?.remove();
  const k = h('div', { class: 'kabar', role: 'status' }, teks);
  document.body.append(k); setTimeout(() => k.remove(), 3500);
}
export function dialog(judul, ...anak) {
  const d = h('dialog', { class: 'dialog', 'aria-label': judul }, h('div', { class: 'dialog-atas' }, h('h2', {}, judul), h('button', { class: 'tutup', type: 'button', 'aria-label': 'Tutup', onclick: () => d.close() }, '×')), ...anak);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal();
  return d;
}
export async function salin(teks) {
  try { await navigator.clipboard.writeText(teks); kabar('Sudah disalin.'); }
  catch { dialog('Salin teks ini', h('textarea', { rows: 4, readOnly: true, onfocus: e => e.target.select() }, teks)); }
}
export function ikon(d) {
  const buat = t => document.createElementNS('http://www.w3.org/2000/svg', t), s = buat('svg'), p = buat('path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s;
}
export const tulisanLogo = () => h('img', { src: import.meta.env.BASE_URL + 'jaitke-tulisan.svg', alt: 'Jaitke', class: 'tulisan-logo' });
export const bintang = () => { const s = ikon('m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.1l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z'); s.setAttribute('class', 'bintang'); return s; };
