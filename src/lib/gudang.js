// Penyimpanan milik penjahit di Google Drive. Setiap akun Google memiliki folder sendiri, jadi data antarpenjahit tidak pernah bertemu.
import * as G from './google.js';
import { Galat, dataKosong, rapikanProfil, simpanModel, ubahStatus, fotoTerbit, susunKatalog, susunCsv, susunCsvUang, catatUang, aturPesanan, kedaluwarsa, simpanTestimoni, hapusTestimoni } from './aturan.js';
const JSONNYA = 'application/json', LEMBAR = 'application/vnd.google-apps.spreadsheet';
const cap = jenis => ({ app: 'jaitke', jenis });
export function buatGudang() {
  let akun, tempat, data, antre = Promise.resolve(), menyiapkan;
  const baca = async () => { data = await (await G.unduh(tempat.data)).json(); if (data?.app !== 'jaitke') throw new Galat('RUSAK', 'Berkas data Jaitke di Drive Anda rusak. Pulihkan versi sebelumnya dari riwayat versi di Google Drive.'); data.uang ??= []; data.testimoni ??= []; return data; };
  const tulis = () => G.isiBerkas(tempat.data, JSON.stringify(data), JSONNYA);
  /* Memakai folder yang sudah ada bila akun ini pernah masuk, atau membuat yang baru. */
  async function siapkan(mulaiBaru) {
    akun = await G.akunSaya();
    const semua = await G.cariBerkas("appProperties has { key='app' and value='jaitke' }"), ada = semua.filter(f => !f.trashed), ambil = jenis => ada.find(f => f.appProperties.jenis === jenis);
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
    if (data.revKatalog !== data.rev && data.profil) await selaraskan().catch(() => {});
  }
  /* Model yang sudah 30 hari di Sampah dihapus dari data. Fotonya masuk Sampah Google Drive, yang dikosongkan Google sendiri. Yang gagal dicoba lagi saat masuk berikutnya. */
  async function bersihkanSampah() {
    const habis = kedaluwarsa(data);
    if (!habis.length) return;
    try {
      const foto = habis.flatMap(m => m.foto).filter(id => data.foto[id]);
      await Promise.all(foto.flatMap(id => [data.foto[id].b, data.foto[id].k]).map(b => G.buangBerkas(b).catch(g => { if (g.kode !== 'TIDAK_ADA') throw g; })));
      const buang = new Set(habis.map(m => m.id)), sisa = { ...data, rev: data.rev + 1, model: data.model.filter(m => !buang.has(m.id)), foto: Object.fromEntries(Object.entries(data.foto).filter(([id]) => !foto.includes(id))) };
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
    const terbit = fotoTerbit(data);
    await pindah([...terbit].filter(id => !data.foto[id].umum), true);
    await G.isiBerkas(tempat.katalog, JSON.stringify(susunKatalog(data)), JSONNYA);
    await pindah(Object.keys(data.foto).filter(id => data.foto[id].umum && !terbit.has(id)), false);
    data.revKatalog = data.rev;
    await tulis();
    salin('lembar', 'Daftar model Jaitke (salinan)', susunCsv).catch(() => {});
  }
  /* Salinan Sheet dikerjakan berurutan supaya isi lama tidak menimpa isi baru. */
  let menyalin = Promise.resolve();
  const salin = (jenis, name, susun) => (menyalin = menyalin.catch(() => {}).then(async () => {
    const csv = susun(data);
    if (tempat[jenis]) return G.isiBerkas(tempat[jenis], csv, 'text/csv');
    tempat[jenis] = (await G.buatBerkas({ name, parents: [tempat.akar], mimeType: LEMBAR, appProperties: cap(jenis) }, csv, 'text/csv')).id;
  }));
  const lengkap = m => ({ ...m, foto: m.foto.map(id => ({ id, ...data.foto[id] })) });
  /* Data terbaru selalu dibaca sebelum diubah supaya perubahan dari HP lain tidak hilang. */
  const ubah = kerja => (antre = antre.catch(() => {}).then(async () => {
    await baca();
    const hasil = kerja(data);
    data.rev++;
    await tulis();
    try { await selaraskan(); } catch (g) { if (g.kode === 'HARUS_MASUK') throw g; throw new Galat('KATALOG', 'Data sudah tersimpan, tetapi katalog belum diperbarui. Tekan sekali lagi.'); }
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
    await (antre = antre.catch(() => {}).then(async () => { await baca(); data.foto[id] ??= { b, k, umum: false }; await tulis(); }));
    return { foto: { id } };
  }
  const AKSI = {
    'profil.simpan': d => ubah(x => { x.profil = rapikanProfil(d.profil); }).then(() => ({ profil: data.profil })),
    'testimoni.simpan': d => ubah(x => simpanTestimoni(x, d.testimoni, d.dasar)).then(() => ({ testimoni: data.testimoni })),
    'testimoni.hapus': d => ubah(x => hapusTestimoni(x, d.id)).then(() => ({ testimoni: data.testimoni })),
    'uang.susulkan': d => susulkanUang(d.daftar),
    'uang.simpan': async d => { const [{ uang, galat }] = await susulkanUang([d]); if (galat) throw galat; return { uang }; },
    'foto.unggah': unggah,
    'foto.ambil': async d => { const f = data.foto[d.id]; if (!f) throw new Galat('TIDAK_ADA', 'Foto tidak ditemukan.'); return { berkas: await (await G.unduh(d.besar ? f.b : f.k)).blob() }; },
    'model.simpan': d => ubah(x => simpanModel(x, d.model, d.dasar)).then(m => ({ model: lengkap(m) })),
    'model.terbit': d => ubah(x => ubahStatus(x, d.id, 'terbit')).then(m => ({ model: lengkap(m) })),
    'model.tarik': d => ubah(x => ubahStatus(x, d.id, 'draf')).then(m => ({ model: lengkap(m) })),
    'model.hapus': d => ubah(x => ubahStatus(x, d.id, 'sampah')).then(m => ({ model: lengkap(m) })),
    'model.pesanan': d => ubah(x => aturPesanan(x, d.id, d.dipesan)).then(m => ({ model: lengkap(m) })),
    'model.pulihkan': d => ubah(x => ubahStatus(x, d.id, 'draf')).then(m => ({ model: lengkap(m) }))
  };
  return {
    async buka(mulaiBaru) { await (menyiapkan ??= siapkan(mulaiBaru).finally(() => { menyiapkan = undefined; })); return this.keadaan(); },
    keadaan: () => ({ akun: { id: akun.permissionId, email: akun.emailAddress }, katalog: tempat.katalog, akar: tempat.akar, profil: data.profil, model: data.model.map(lengkap), uang: data.uang, testimoni: data.testimoni }),
    siap: () => !!(tempat && data),
    async segarkan() { await (antre = antre.catch(() => {}).then(baca).then(bersihkanSampah)); return this.keadaan(); },
    jalankan: (aksi, d = {}) => AKSI[aksi](d)
  };
}
