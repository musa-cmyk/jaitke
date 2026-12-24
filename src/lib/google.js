// Masuk dengan Google dan panggilan ke Drive. Tanda masuk disimpan di tab ini saja supaya bertahan saat halaman dimuat ulang; hilang ketika tab ditutup.
import { ID_KLIEN, KUNCI_API, IZIN } from '../konfigurasi.js';
import { Galat } from './aturan.js';
const API = 'https://www.googleapis.com/drive/v3', UNGGAH = 'https://www.googleapis.com/upload/drive/v3';
const KUNCI = 'jaitke:tanda', tab = { ambil() { try { return JSON.parse(sessionStorage.getItem(KUNCI)); } catch { return null; } }, simpan(v) { try { v ? sessionStorage.setItem(KUNCI, JSON.stringify(v)) : sessionStorage.removeItem(KUNCI); } catch { /* penyimpanan tab tidak tersedia */ } } };
let { tanda = null, habis = 0 } = tab.ambil() ?? {}, pustaka;
export const siapDipakai = () => !!(ID_KLIEN && KUNCI_API);
export const tersambung = () => !!tanda && Date.now() < habis;
export const putuskan = () => { tanda = null; habis = 0; tab.simpan(null); };
export function pasangTanda(t, detik) { tanda = t; habis = Date.now() + (detik - 120) * 1000; tab.simpan({ tanda, habis }); }
export function muatPustaka() {
  return pustaka ??= new Promise((ya, tidak) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ya;
    s.onerror = () => { pustaka = undefined; s.remove(); tidak(new Galat('SAMBUNGAN', 'Layanan masuk Google belum termuat. Periksa internet Anda, lalu coba lagi.')); };
    document.head.append(s);
  });
}
/* Harus dipanggil langsung dari ketukan supaya jendela Google tidak diblokir. */
export function masuk(email) {
  return new Promise((ya, tidak) => {
    const g = globalThis.google?.accounts?.oauth2;
    if (!g) { muatPustaka().catch(() => {}); return tidak(new Galat('SAMBUNGAN', 'Layanan masuk Google sedang dimuat. Coba lagi sebentar.')); }
    g.initTokenClient({
      client_id: ID_KLIEN, scope: IZIN, login_hint: email, prompt: '',
      callback: r => {
        if (r.error) return tidak(new Galat('BATAL', r.error === 'access_denied' ? 'Izin belum diberikan. Jaitke memerlukannya untuk menyimpan data di Drive Anda.' : 'Belum berhasil masuk. Coba lagi.'));
        if (!r.scope?.split(' ').includes(IZIN)) return tidak(new Galat('BATAL', 'Izin Google Drive belum dicentang. Coba masuk lagi dan centang izinnya.'));
        pasangTanda(r.access_token, Number(r.expires_in)); ya();
      },
      error_callback: e => tidak(new Galat('BATAL', e.type === 'popup_failed_to_open' ? 'Jendela masuk Google diblokir peramban. Izinkan pop-up untuk situs ini, lalu coba lagi.' : 'Jendela masuk Google ditutup sebelum selesai.'))
    }).requestAccessToken();
  });
}
async function kirim(alamat, opsi, batas) {
  let r;
  try { r = await fetch(alamat, { ...opsi, signal: AbortSignal.timeout(batas) }); }
  catch { throw new Galat('SAMBUNGAN', 'Tidak bisa terhubung. Periksa internet Anda, lalu coba lagi.'); }
  if (r.ok) return r;
  const alasan = (await r.json().catch(() => null))?.error?.errors?.[0]?.reason ?? '';
  if (r.status === 401) { putuskan(); throw new Galat('HARUS_MASUK', 'Sambungan ke Google sudah habis waktunya.'); }
  if (r.status === 404) throw new Galat('TIDAK_ADA', 'Berkas tidak ditemukan.');
  if (alasan === 'storageQuotaExceeded') throw new Galat('PENUH', 'Penyimpanan Google Anda penuh. Kosongkan sebagian, lalu coba lagi.');
  if (r.status === 429 || r.status >= 500 || /rateLimit/i.test(alasan)) throw new Galat('SIBUK', 'Google sedang sibuk. Coba lagi sebentar.');
  throw new Galat('GANGGUAN', 'Google menolak permintaan ini. Coba lagi, atau masuk ulang.');
}
const jeda = ms => new Promise(r => setTimeout(r, ms));
/* Permintaan yang aman diulang dicoba lagi bila Google sibuk. */
async function panggil(alamat, opsi = {}, batas = 25000) {
  if (!tersambung()) throw new Galat('HARUS_MASUK', 'Sambungan ke Google sudah habis waktunya.');
  const o = { ...opsi, headers: { ...opsi.headers, authorization: `Bearer ${tanda}` } }, aman = o.method !== 'POST';
  for (let i = 0; ; i++) {
    try { return await kirim(alamat, o, batas); } catch (g) { if (!aman || i >= 2 || g.kode !== 'SIBUK') throw g; await jeda(800 * 2 ** i); }
  }
}
const json = (alamat, opsi) => panggil(alamat, opsi).then(r => r.json());
const BIDANG = 'id,name,mimeType,parents,appProperties,createdTime,trashed';
export const akunSaya = async () => (await json(`${API}/about?fields=user(displayName,emailAddress,permissionId)`)).user;
export async function cariBerkas(q) {
  const hasil = []; let hal;
  do {
    const r = await json(`${API}/files?${new URLSearchParams({ q, fields: `nextPageToken,files(${BIDANG})`, pageSize: '200', orderBy: 'createdTime', ...(hal && { pageToken: hal }) })}`);
    hasil.push(...r.files); hal = r.nextPageToken;
  } while (hal);
  return hasil;
}
const kepala = { 'content-type': 'application/json' };
export const buatFolder = (name, induk, appProperties) => json(`${API}/files?fields=${BIDANG}`, { method: 'POST', headers: kepala, body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder', parents: induk && [induk], appProperties }) });
export const bukaUmum = id => json(`${API}/files/${id}/permissions?fields=id`, { method: 'POST', headers: kepala, body: JSON.stringify({ type: 'anyone', role: 'reader' }) });
function gabung(meta, isi, jenis) {
  const b = 'jaitke' + crypto.randomUUID();
  return { headers: { 'content-type': `multipart/related; boundary=${b}` }, body: new Blob([`--${b}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\ncontent-type: ${jenis}\r\n\r\n`, isi, `\r\n--${b}--`]) };
}
export const buatBerkas = (meta, isi, jenis) => panggil(`${UNGGAH}/files?uploadType=multipart&fields=${BIDANG}`, { method: 'POST', ...gabung(meta, isi, jenis) }, 60000).then(r => r.json());
export const isiBerkas = (id, isi, jenis) => json(`${UNGGAH}/files/${id}?uploadType=media&fields=id`, { method: 'PATCH', headers: { 'content-type': jenis }, body: isi });
export const pindahkan = (id, dari, ke) => json(`${API}/files/${id}?${new URLSearchParams({ addParents: ke, removeParents: dari, fields: 'id,parents' })}`, { method: 'PATCH', headers: kepala, body: '{}' });
export const buangBerkas = id => json(`${API}/files/${id}?fields=id`, { method: 'PATCH', headers: kepala, body: JSON.stringify({ trashed: true }) });
export const unduh = id => panggil(`${API}/files/${id}?alt=media`, {}, 40000);
export const alamatUmum = id => `${API}/files/${id}?${new URLSearchParams({ alt: 'media', key: KUNCI_API })}`;
export const unduhFotoUmum = id => kirim(alamatUmum(id), {}, 40000).then(r => r.blob());
export async function unduhUmum(id) {
  const ambil = () => kirim(alamatUmum(id), { cache: 'no-cache' }, 20000).then(r => r.json(), g => { throw g; });
  try { return await ambil(); } catch (g) {
    if (g.kode === 'SAMBUNGAN' || g.kode === 'SIBUK') { await jeda(700); return ambil(); }
    if (g instanceof SyntaxError) throw new Galat('LINK', 'Link ini bukan katalog Jaitke.');
    if (g.kode === 'TIDAK_ADA') throw new Galat('LINK', 'Katalog tidak ditemukan. Mungkin linknya terpotong atau katalognya sudah dihapus.');
    throw g;
  }
}
