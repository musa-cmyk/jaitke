// Google Drive tiruan dengan banyak akun. Menolak akses ke berkas akun lain, seperti Drive asli.
export function buatDrive() {
  const g = { berkas: {}, tanda: {}, catatan: [], gagal: null }; let n = 0, jam = Date.parse('2026-01-01');
  g.akun = (nama, t = 'tanda-' + nama) => { g.tanda[t] = nama; return t; };
  const umum = f => !!f && (f.umum || (f.parents ?? []).some(p => umum(g.berkas[p]))), diSampah = f => !!f && (f.trashed || (f.parents ?? []).some(p => diSampah(g.berkas[p])));
  g.umum = id => umum(g.berkas[id]);
  g.milik = nama => Object.values(g.berkas).filter(f => f.pemilik === nama);
  const lihat = f => ({ id: f.id, name: f.name, mimeType: f.mimeType, parents: f.parents, appProperties: f.appProperties, createdTime: f.createdTime, trashed: diSampah(f) });
  const balas = (isi, status = 200, jenis = 'application/json') => new Response(isi instanceof Buffer ? isi : JSON.stringify(isi), { status, headers: { 'content-type': jenis } }), salah = (s, reason = '') => balas({ error: { errors: [{ reason }] } }, s);
  g.tangani = async (url, o = {}) => {
    const u = new URL(url), m = o.method ?? 'GET', kepala = new Headers(o.headers), t = kepala.get('authorization')?.slice(7), siapa = g.tanda[t], jalur = u.pathname.replace('/upload', '').replace('/drive/v3', '');
    const badan = o.body ? Buffer.from(await new Response(o.body).arrayBuffer()) : null;
    g.catatan.push({ siapa, m, jalur, q: u.search });
    if (g.gagal) { const r = g.gagal({ siapa, m, jalur, badan }); if (r) return salah(...r); }
    const id = jalur.match(/^\/files\/([\w-]+)/)?.[1], f = g.berkas[id];
    if (!t) return u.searchParams.get('key') === 'kunci-uji' && u.searchParams.get('alt') === 'media' && umum(f) ? balas(f.isi, 200, f.mimeType) : salah(404);
    if (!siapa) return salah(401);
    if (jalur === '/about') return balas({ user: { displayName: siapa, emailAddress: `${siapa}@contoh.id`, permissionId: 'pid-' + siapa } });
    if (id && f?.pemilik !== siapa) return salah(404);
    if (jalur === '/files' && m === 'GET') {
      const q = u.searchParams.get('q'), [, k, v] = q.match(/key='(\w+)' and value='([\w-]+)'/);
      return balas({ files: g.milik(siapa).filter(x => x.appProperties?.[k] === v && !(q.includes('trashed=false') && diSampah(x))).sort((a, b) => a.createdTime.localeCompare(b.createdTime)).map(lihat) });
    }
    const pecah = () => { const b = kepala.get('content-type').split('boundary=')[1], s = badan.toString('latin1').split('--' + b), ambil = x => x.slice(x.indexOf('\r\n\r\n') + 4, -2); return [JSON.parse(Buffer.from(ambil(s[1]), 'latin1').toString()), Buffer.from(ambil(s[2]), 'latin1')]; };
    if (jalur === '/files' && m === 'POST') {
      const [meta, isi] = u.pathname.startsWith('/upload') ? pecah() : [JSON.parse(badan), null];
      if ((meta.parents ?? []).some(p => g.berkas[p]?.pemilik !== siapa)) return salah(404);
      const b = { ...meta, id: 'berkas-tiruan-' + String(++n).padStart(8, '0'), pemilik: siapa, isi, createdTime: new Date(jam += 1000).toISOString() };
      g.berkas[b.id] = b; return balas(lihat(b));
    }
    if (jalur.endsWith('/permissions')) { const x = JSON.parse(badan); if (x.type !== 'anyone' || x.role !== 'reader') return salah(400); f.umum = true; return balas({ id: 'anyone' }); }
    if (m === 'PATCH') {
      if (u.pathname.startsWith('/upload')) f.isi = badan;
      else if (JSON.parse(badan).trashed !== undefined) f.trashed = JSON.parse(badan).trashed;
      else { const tambah = u.searchParams.get('addParents'), buang = u.searchParams.get('removeParents'); f.parents = [...new Set([...f.parents.filter(p => p !== buang), tambah])]; }
      return balas(lihat(f));
    }
    return balas(f.isi, 200, f.mimeType);
  };
  return g;
}
