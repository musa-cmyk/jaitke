// Kata sandi diolah di HP; yang dikirim ke skrip hanya hasil olahannya.
export async function olahSandi(sandi, garam, putaran = 310000) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(sandi.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(garam), iterations: putaran }, k, 256);
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
