// Gudang untuk mode contoh. Semua terjadi di ingatan halaman ini: tidak ada yang dikirim ke Google atau disimpan di HP.
import { Galat, rapikanProfil, simpanModel, ubahStatus, catatUang, aturPesanan, simpanTestimoni, hapusTestimoni, simpanJasa, hapusJasa } from './aturan.js';
import { dataContoh } from '../contoh.js';
export function buatGudangContoh() {
  const data = dataContoh(), lengkap = m => ({ ...m, foto: m.foto.map(id => ({ id, ...data.foto[id] })) }), ucapan = () => data.testimoni.map(t => ({ ...t, foto: data.foto[t.foto] ? { id: t.foto, ...data.foto[t.foto] } : null }));
  const daftar = b => Object.entries(b ?? {}).forEach(([id, f]) => { data.foto[id] ??= f; }), status = s => ({ id }) => ({ model: lengkap(ubahStatus(data, id, s)) });
  const AKSI = {
    'profil.simpan': d => ({ profil: data.profil = rapikanProfil(d.profil) }),
    'testimoni.simpan': d => { daftar(d.berkas); simpanTestimoni(data, d.testimoni, d.dasar); return { testimoni: ucapan() }; },
    'testimoni.hapus': d => { hapusTestimoni(data, d.id); return { testimoni: ucapan() }; },
    'jasa.simpan': d => { simpanJasa(data, d.jasa, d.dasar); return { jasa: data.jasa }; },
    'jasa.hapus': d => { hapusJasa(data, d.id); return { jasa: data.jasa }; },
    'uang.susulkan': d => d.daftar.map(x => { try { return { uang: catatUang(data, x.uang, x.dasar) }; } catch (galat) { return { galat }; } }),
    'foto.unggah': d => ({ id: d.id, b: URL.createObjectURL(d.besar), k: URL.createObjectURL(d.kecil) }),
    'foto.batal': () => {},
    'foto.ambil': async d => ({ berkas: await gambarBerkas(d.besar ? data.foto[d.id].b : data.foto[d.id].k) }),
    'model.simpan': d => { daftar(d.berkas); const m = simpanModel(data, d.model, d.dasar); return { model: lengkap(d.terbit ? ubahStatus(data, m.id, 'terbit') : m) }; },
    'model.terbit': status('terbit'), 'model.tarik': status('draf'), 'model.hapus': status('sampah'), 'model.pulihkan': status('draf'),
    'model.pesanan': d => ({ model: lengkap(aturPesanan(data, d.id, d.dipesan)) })
  };
  const keadaan = () => ({ akun: { id: 'contoh', email: 'contoh (tanpa akun)' }, katalog: 'contoh', akar: 'contoh', profil: data.profil, model: data.model.map(lengkap), uang: data.uang, testimoni: ucapan(), jasa: data.jasa });
  return { buka: async () => keadaan(), segarkan: async () => keadaan(), keadaan, siap: () => true, sibuk: () => false, selesaikan: async () => {}, jalankan: async (aksi, d = {}) => { if (!AKSI[aksi]) throw new Galat('CONTOH', 'Tidak tersedia di contoh.'); return AKSI[aksi](d); } };
}
/* Gambar contoh berupa SVG; diubah ke JPEG supaya bisa dipakai membuat gambar promosi. */
async function gambarBerkas(alamat) {
  const g = new Image(); g.src = alamat; await g.decode();
  const k = document.createElement('canvas'); k.width = g.naturalWidth || 960; k.height = g.naturalHeight || 1280; const x = k.getContext('2d'); x.drawImage(g, 0, 0, k.width, k.height);
  return new Promise(ya => k.toBlob(ya, 'image/jpeg', .9));
}
