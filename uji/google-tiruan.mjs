// Google tiruan untuk uji: cukup meniru perilaku yang dipakai Kode.gs.
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import vm from 'node:vm';

export function buatGoogle() {
  const g = { waktu: Date.now(), props: {}, cache: {}, lembar: {}, berkas: {}, folder: {}, pesan: [], rumus: [] };
  let n = 0;
  const sel = v => { if (typeof v !== 'string') return v; if (v[0] === "'") return v.slice(1); if (v[0] === '=') { g.rumus.push(v); return '#RUMUS'; } return v; };
  const lembar = nama => ({
    getDataRange: () => ({ getValues: () => g.lembar[nama].map(b => [...b]) }),
    getRange: (r, k, nr, nk) => ({ setValues: v => { if (v.length !== nr || v[0].length !== nk) throw Error('ukuran'); v.forEach((b, i) => { g.lembar[nama][r - 1 + i] = b.map(sel); }); } })
  });
  const berkas = id => { const b = g.berkas[id]; if (!b) throw Error('berkas tidak ada'); return { getId: () => id, moveTo: f => { b.folder = f.getId(); }, getBlob: () => ({ getBytes: () => b.isi }) }; };
  const folder = id => ({ getId: () => id, createFolder: nama => buatFolder(nama), setSharing: () => { g.folder[id].umum = true; }, createFile: b => { const i = 'berkas' + ++n; g.berkas[i] = { ...b, folder: id }; return berkas(i); } });
  const buatFolder = nama => { const id = 'folder' + ++n; g.folder[id] = { nama }; return folder(id); };
  class Waktu extends Date { constructor(...a) { a.length ? super(...a) : super(g.waktu); } static now() { return g.waktu; } }
  const c = {
    Date: Waktu, console: { error: e => g.pesan.push('GALAT ' + e) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => g.props[k] ?? null, setProperty: (k, v) => { if (v.length > 9000) throw Error('properti terlalu besar'); g.props[k] = v; }, deleteProperty: k => { delete g.props[k]; } }) },
    CacheService: { getScriptCache: () => ({ get: k => g.cache[k] ?? null, put: (k, v) => { g.cache[k] = v; }, remove: k => { delete g.cache[k]; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { flush() {}, getUi: () => ({ alert: t => g.pesan.push(t) }), getActive: () => ({ getSheetByName: k => g.lembar[k] ? lembar(k) : null, insertSheet: k => { g.lembar[k] = []; return lembar(k); } }) },
    DriveApp: { Access: {}, Permission: {}, createFolder: buatFolder, getFolderById: folder, getFileById: berkas },
    Utilities: { DigestAlgorithm: {}, Charset: {}, getUuid: () => randomUUID(), computeDigest: (_, t) => [...new Int8Array(createHash('sha256').update(t).digest())], newBlob: (isi, jenis, nama) => ({ isi, jenis, nama }), base64Decode: s => Buffer.from(s, 'base64'), base64Encode: b => Buffer.from(b).toString('base64') },
    ContentService: { MimeType: {}, createTextOutput: t => ({ t, setMimeType() { return this; } }) }
  };
  vm.createContext(c);
  const kode = readFileSync(new URL('../apps-script/Kode.gs', import.meta.url), 'utf8');
  vm.runInContext(kode, c);
  // Variabel global Apps Script kosong lagi di setiap panggilan.
  const segar = () => vm.runInContext('_baris = {}', c);
  g.skrip = c;
  g.get = p => { segar(); return JSON.parse(c.doGet({ parameter: p }).t); };
  g.post = (aksi, data, sesi) => { segar(); return JSON.parse(c.doPost({ postData: { contents: typeof aksi === 'string' ? JSON.stringify({ aksi, data, sesi }) : aksi.mentah } }).t); };
  return g;
}
