import { INFO, SAWERIA, VERSI_APP } from '../konfigurasi.js';
import { h, dialog, simpanan } from '../lib/dom.js';
const JEDA = 6 * 3600e3;
const aman = u => { try { return new URL(u).protocol === 'https:' ? u : null; } catch { return null; } };
const angka = v => String(v).split('.').map(Number);
export const banding = (a, b) => { const x = angka(a), y = angka(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
export const saring = (daftar, versi) => (Array.isArray(daftar) ? daftar : []).filter(p => p?.id && p.title && (!p.minVersion || banding(versi, p.minVersion) >= 0) && (!p.maxVersion || banding(versi, p.maxVersion) <= 0)).sort((a, b) => (b.pinned === true) - (a.pinned === true) || String(b.date).localeCompare(String(a.date)));
export async function ambilInfo(paksa) {
  const c = simpanan.ambil('info');
  if (!paksa && c && Date.now() - c.waktu < JEDA) return c.data;
  try {
    const r = await fetch(INFO, { signal: AbortSignal.timeout(6000), cache: 'no-cache' });
    if (!r.ok) throw 0;
    const data = await r.json(); simpanan.simpan('info', { waktu: Date.now(), data }); return data;
  } catch { return c?.data ?? null; }
}
export const linkDukungan = info => aman(info?.donation?.saweria) ?? SAWERIA;
export function tombolLonceng() {
  const badge = h('b', { class: 'badge', hidden: true }), t = h('button', { class: 'lonceng', type: 'button', 'aria-label': 'Info dan pembaruan' }, ikonLonceng(), badge);
  let info;
  const sudah = () => simpanan.ambil('dibaca') ?? [];
  const baru = () => saring(info?.announcements, VERSI_APP).filter(p => !sudah().includes(p.id));
  const hitung = () => { const n = baru().length; badge.hidden = !n; badge.textContent = n; };
  const kartu = p => h('article', { class: 'info' }, h('small', {}, p.date ?? ''), h('h3', {}, p.title), h('p', {}, p.body ?? ''), aman(p.url) && h('a', { href: p.url, target: '_blank', rel: 'noopener' }, 'Buka'));
  const tandai = d => { simpanan.simpan('dibaca', [...new Set([...sudah(), ...d.map(p => p.id)])].slice(-200)); hitung(); };
  t.addEventListener('click', () => {
    const d = saring(info?.announcements, VERSI_APP), w = h('div', {}, d.length ? d.map(kartu) : h('p', {}, 'Belum ada info baru.'));
    const p = h('button', { class: 'tombol tipis', type: 'button', onclick: async () => { p.disabled = true; info = await ambilInfo(true); w.replaceChildren(...saring(info?.announcements, VERSI_APP).map(kartu)); p.disabled = false; } }, 'Periksa sekarang');
    dialog('Info', w, p); tandai(d);
  });
  ambilInfo().then(i => { info = i; hitung(); const p = baru().find(x => x.type === 'penting'); if (p) { dialog(p.title, kartu(p)); tandai([p]); } });
  return t;
}
function ikonLonceng() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20.5a2.3 2.3 0 0 0 4 0'); s.append(p); return s;
}
