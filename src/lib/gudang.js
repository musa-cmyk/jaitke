// Penyimpanan milik penjahit di Google Drive. Setiap akun Google memiliki folder sendiri, jadi data antarpenjahit tidak pernah bertemu.
import * as G from './google.js';
import { Galat, dataKosong, rapikanProfil, simpanModel, ubahStatus, fotoTerbit, susunKatalog, susunCsv, susunCsvUang, catatUang, aturPesanan, kedaluwarsa, simpanTestimoni, hapusTestimoni, simpanJasa, hapusJasa, daftarkanFoto } from './aturan.js';
const JSONNYA = 'application/json', LEMBAR = 'application/vnd.google-apps.spreadsheet';
const cap = jenis => ({ app: 'jaitke', jenis });
/* lapor(keadaan, galat) dipanggil saat katalog mulai diperbarui ('jalan'), selesai ('selesai'), atau gagal ('gagal'). */
export function buatGudang(lapor = () => {}) {
  let akun, tempat, data, antre = Promise.resolve(), menyiapkan;
  const baca = async () => { data = await (await G.unduh(tempat.data)).json(); if (data?.app !== 'jaitke') throw new Galat('RUSAK', 'Berkas data Jaitke di Drive Anda rusak. Pulihkan versi sebelumnya dari riwayat versi di Google Drive.'); data.uang ??= []; data.testimoni ??= []; data.jasa ??= []; data.fotoBuang ??= []; return data; };
  const tulis = () => G.isiBerkas(tempat.data, JSON.stringify(data), JSONNYA);
  /* Memakai folder yang sudah ada bila akun ini pernah masuk, atau membuat yang baru. */
  async function siapkan(mulaiBaru) {
    const [siapa, semua] = await Promise.all([G.akunSaya(), G.cariBerkas("appProperties has { key='app' and value='jaitke' }")]); akun = siapa;
    const ada = semua.filter(f => !f.trashed), ambil = jenis => ada.find(f => f.appProperties.jenis === jenis);
    if (!ambil('data') && !mulaiBaru && semua.some(f => f.appProperties.jenis === 'data')) throw new Galat('TERHAPUS', 'Folder Jaitke Anda ada di Sampah Google Drive. Pulihkan dulu dari Sampah, lalu masuk lagi.');
    const akar = ambil('akar') ?? await G.buatFolder('Jaitke', null, cap('akar'));
    const pribadi = ambil('pribadi') ?? await G.buatFolder('Pribadi', akar.id, cap('pribadi'));
    let umum = ambil('umum');
    if (!umum) umum = await G.buatFolder('Katalog (bisa dilihat umum)', akar.id, cap('umum'));
    if (!ambil('katalog')) await G.bukaUmum(umum.id);
    const berkas = ambil('data') ?? await G.buatBerkas({ name: 'data-jaitke.json', parents: [pribadi.id], mimeType: JSONNYA, appProperties: cap('data') }, JSON.stringify(dataKosong()), JSONNYA);
    const katalog = ambil('katalog') ?? await G.buatBerkas({ name: 'katalog.json', parents: [umum.id], mimeType: JSONNYA, appProperties: cap('katalog') }, JSON.stringify(susunKatalog(dataKosong())), JSONNYA);
    tempat = { akar: akar.id, pribadi: pribadi.id, umum: umum.id, data: berkas.id, katalog: katalog.id, lembar: ambil('lembar')?.id, lembarUang: ambil('lembarUang')?.id };
    await baca();
    await bersihkanSampah();
    if (data.revKatalog !== data.rev && data.profil) { perlu = true; sinkronkan().catch(() => {}); }
  }
  /* Foto pelanggan yang dilepas juga dibuang. Model yang sudah 30 hari di Sampah dihapus dari data. Fotonya masuk Sampah Google Drive, yang dikosongkan Google sendiri. Yang gagal dicoba lagi saat masuk berikutnya. */
  async function bersihkanSampah() {
    const habis = kedaluwarsa(data), dipakai = new Set([...data.model.filter(m => !habis.includes(m)).flatMap(m => m.foto), ...data.testimoni.map(t => t.foto)]), lepas = data.fotoBuang.filter(id => !dipakai.has(id));
    if (!habis.length && !data.fotoBuang.length) return;
    try {
      const foto = [...habis.flatMap(m => m.foto), ...lepas].filter(id => data.foto[id]);
      await Promise.all(foto.flatMap(id => [data.foto[id].b, data.foto[id].k]).map(b => G.buangBerkas(b).catch(g => { if (g.kode !== 'TIDAK_ADA') throw g; })));
      const buang = new Set(habis.map(m => m.id)), sisa = { ...data, rev: data.rev + (habis.length ? 1 : 0), fotoBuang: [], model: data.model.filter(m => !buang.has(m.id)), foto: Object.fromEntries(Object.entries(data.foto).filter(([id]) => !foto.includes(id))) };
      await G.isiBerkas(tempat.data, JSON.stringify(sisa), JSONNYA); data = sisa;
    } catch { /* tidak menghalangi pemakaian */ }
  }
  async function pindah(ids, umum) {
    await Promise.all(ids.map(async id => {
      const f = data.foto[id], [dari, ke] = umum ? [tempat.pribadi, tempat.umum] : [tempat.umum, tempat.pribadi];
      await Promise.all([f.b, f.k].map(b => G.pindahkan(b, dari, ke))); f.umum = umum;
    }));
  }
  /* Foto dibuka dulu, lalu katalog ditulis, baru foto yang ditarik dikunci lagi. Bila terputus, diulang saat masuk berikutnya. */
  async function selaraskan() {
    const terbit = fotoTerbit(data), rev = data.rev, buka = [...terbit].filter(id => !data.foto[id].umum), tutup = Object.keys(data.foto).filter(id => data.foto[id].umum && !terbit.has(id));
    await pindah(buka, true);
    await G.isiBerkas(tempat.katalog, JSON.stringify(susunKatalog(data)), JSONNYA);
    await pindah(tutup, false);
    /* Dibaca lagi supaya simpanan dari HP lain selama proses ini tidak tertimpa. */
    await baca();
    for (const [ids, umum] of [[buka, true], [tutup, false]]) for (const id of ids) if (data.foto[id]) data.foto[id].umum = umum;
    data.revKatalog = rev;
    await tulis();
    salin('lembar', 'Daftar model Jaitke (salinan)', susunCsv).catch(() => {});
    if (data.fotoBuang.length) await bersihkanSampah();
  }
  /* Katalog diperbarui di belakang layar, jadi penjahit tidak perlu menunggu. Simpanan yang sudah antre didahulukan. */
  let perlu = false, sinkron = null;
  const sinkronkan = () => sinkron ??= (async () => {
    lapor('jalan');
    try { while (perlu) { await antre.catch(() => {}); perlu = false; await (antre = antre.catch(() => {}).then(selaraskan)); } }
    catch (g) { perlu = true; sinkron = null; lapor('gagal', g); throw g; }
    sinkron = null; lapor('selesai');
  })();
  /* Salinan Sheet dikerjakan berurutan supaya isi lama tidak menimpa isi baru. */
  let menyalin = Promise.resolve();
  const salin = (jenis, name, susun) => (menyalin = menyalin.catch(() => {}).then(async () => {
    const csv = susun(data);
    if (tempat[jenis]) return G.isiBerkas(tempat[jenis], csv, 'text/csv');
    tempat[jenis] = (await G.buatBerkas({ name, parents: [tempat.akar], mimeType: LEMBAR, appProperties: cap(jenis) }, csv, 'text/csv')).id;
  }));
  const lengkapUcapan = t => ({ ...t, foto: data.foto[t.foto] ? { id: t.foto, ...data.foto[t.foto] } : null });
  const lengkap = m => ({ ...m, foto: m.foto.map(id => ({ id, ...data.foto[id] })) });
  /* Data terbaru selalu dibaca sebelum diubah supaya perubahan dari HP lain tidak hilang. Selesai begitu data tersimpan. */
  const ubah = kerja => (antre = antre.catch(() => {}).then(async () => {
    await baca();
    const sebelum = JSON.stringify(susunKatalog(data)), selaras = data.revKatalog === data.rev, hasil = kerja(data);
    data.rev++;
    const terbit = fotoTerbit(data), tetap = selaras && !data.fotoBuang.length && sebelum === JSON.stringify(susunKatalog(data)) && Object.entries(data.foto).every(([id, f]) => !!f.umum === terbit.has(id));
    /* Draf tidak mengubah katalog, jadi tidak ada yang perlu diperbarui. */
    if (tetap) data.revKatalog = data.rev;
    await tulis();
    if (tetap) salin('lembar', 'Daftar model Jaitke (salinan)', susunCsv).catch(() => {}); else { perlu = true; sinkronkan().catch(() => {}); }
    return hasil;
  }));
  /* Catatan uang tidak menyentuh katalog, jadi cukup satu kali baca dan satu kali tulis. */
  const susulkanUang = daftar => (antre = antre.catch(() => {}).then(async () => {
    await baca();
    const hasil = daftar.map(d => { try { return { uang: catatUang(data, d.uang, d.dasar) }; } catch (galat) { return { galat, kini: data.uang.find(u => u.id === d.uang.id) }; } });
    if (!hasil.some(x => x.uang)) return hasil;
    await tulis();
    salin('lembarUang', 'Catatan uang Jaitke (salinan)', susunCsvUang).catch(() => {});
    return hasil;
  }));
  async function unggah({ id, besar, kecil, ulang }) {
    if (!/^f-[a-f0-9-]{36}$/.test(id)) throw new Galat('ISI_RUSAK', 'Tanda pengenal foto tidak sah.');
    const cek = ulang ? await G.cariBerkas(`appProperties has { key='foto' and value='${id}' } and trashed=false`) : [];
    const kirim = async (ukuran, isi) => cek.find(f => f.appProperties.ukuran === ukuran)?.id ?? (await G.buatBerkas({ name: `${id}-${ukuran}.jpg`, parents: [tempat.pribadi], mimeType: 'image/jpeg', appProperties: { foto: id, ukuran } }, isi, 'image/jpeg')).id;
    const [b, k] = await Promise.all([kirim('besar', besar), kirim('kecil', kecil)]);
    return { id, b, k };
  }
  const AKSI = {
    'profil.simpan': d => ubah(x => { x.profil = rapikanProfil(d.profil); }).then(() => ({ profil: data.profil })),
    'testimoni.simpan': d => ubah(x => { daftarkanFoto(x, d.berkas); simpanTestimoni(x, d.testimoni, d.dasar); return x.testimoni.map(lengkapUcapan); }).then(testimoni => ({ testimoni })),
    'testimoni.hapus': d => ubah(x => { hapusTestimoni(x, d.id); return x.testimoni.map(lengkapUcapan); }).then(testimoni => ({ testimoni })),
    'jasa.simpan': d => ubah(x => { simpanJasa(x, d.jasa, d.dasar); return x.jasa; }).then(jasa => ({ jasa })),
    'jasa.hapus': d => ubah(x => { hapusJasa(x, d.id); return x.jasa; }).then(jasa => ({ jasa })),
    'uang.susulkan': d => susulkanUang(d.daftar),
    'uang.simpan': async d => { const [{ uang, galat }] = await susulkanUang([d]); if (galat) throw galat; return { uang }; },
    'foto.unggah': unggah,
    /* Foto yang sudah terunggah tetapi batal dipakai. */
    'foto.batal': async d => { if (data?.foto[d.id]) return; await Promise.all([d.b, d.k].map(G.buangBerkas)); },
    'foto.ambil': async d => { const f = data.foto[d.id]; if (!f) throw new Galat('TIDAK_ADA', 'Foto tidak ditemukan.'); return { berkas: await (await G.unduh(d.besar ? f.b : f.k)).blob() }; },
    'model.simpan': d => ubah(x => { daftarkanFoto(x, d.berkas); const m = simpanModel(x, d.model, d.dasar); return d.terbit ? ubahStatus(x, m.id, 'terbit') : m; }).then(m => ({ model: lengkap(m) })),
    'model.terbit': d => ubah(x => ubahStatus(x, d.id, 'terbit')).then(m => ({ model: lengkap(m) })),
    'model.tarik': d => ubah(x => ubahStatus(x, d.id, 'draf')).then(m => ({ model: lengkap(m) })),
    'model.hapus': d => ubah(x => ubahStatus(x, d.id, 'sampah')).then(m => ({ model: lengkap(m) })),
    'model.pesanan': d => ubah(x => aturPesanan(x, d.id, d.dipesan)).then(m => ({ model: lengkap(m) })),
    'model.pulihkan': d => ubah(x => ubahStatus(x, d.id, 'draf')).then(m => ({ model: lengkap(m) }))
  };
  return {
    async buka(mulaiBaru) { await (menyiapkan ??= siapkan(mulaiBaru).finally(() => { menyiapkan = undefined; })); return this.keadaan(); },
    keadaan: () => ({ akun: { id: akun.permissionId, email: akun.emailAddress }, katalog: tempat.katalog, akar: tempat.akar, profil: data.profil, model: data.model.map(lengkap), uang: data.uang, testimoni: data.testimoni.map(lengkapUcapan), jasa: data.jasa }),
    /* Untuk mencoba lagi setelah gagal, dan untuk menunggu sampai katalog benar-benar terbaru. */
    selesaikan: async () => { if (perlu || sinkron) await sinkronkan(); },
    sibuk: () => !!sinkron,
    siap: () => !!(tempat && data),
    async segarkan() { await (antre = antre.catch(() => {}).then(baca).then(bersihkanSampah)); return this.keadaan(); },
    jalankan: (aksi, d = {}) => AKSI[aksi](d)
  };
}
