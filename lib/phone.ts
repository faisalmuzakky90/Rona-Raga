/* ============================================================
   PHONE — normalisasi & format tampilan
   Format target: "+62 812 3456 7890" (kode negara 2 digit + 3 + 4 + 4)
   ============================================================ */

/** Buang spasi & strip, ubah awalan 0 / 62 → +62 */
export function normalizePhoneInput(raw: string): string {
  let s = raw.trim().replace(/[\s\-()]/g, '');

  if (!s) return '';

  // Awali '+' → biarkan
  if (s.startsWith('+')) return s;

  // Awali '0' → asumsikan Indonesia +62
  if (s.startsWith('0')) return '+62' + s.slice(1);

  // Awali '62' (tanpa +) → tambah +
  if (s.startsWith('62')) return '+' + s;

  // Tanpa awalan yang dikenal → tambahkan + (biar validasi yang menentukan)
  return '+' + s;
}

/** Validasi: harus '+' diikuti 9–15 digit */
export function isValidPhone(raw: string): boolean {
  const n = normalizePhoneInput(raw);
  return /^\+[0-9]{9,15}$/.test(n);
}

/** Format tampilan: +62 812 3456 7890
 *  - kode negara: 2 digit setelah '+'
 *  - sisanya (harus 9–13 digit): grup 3-4-4 jika 11 digit, dst.
 *    Jika tidak pas, tampilkan +62 81234567890 (tanpa grup) agar tidak salah potong.
 */
export function formatPhoneDisplay(raw: string): string {
  const n = normalizePhoneInput(raw);
  const m = n.match(/^\+([0-9]{1,2})([0-9]+)$/);
  if (!m) return n;

  const [, cc, rest] = m;

  // Coba grup 3-4-4 jika rest 11 digit (total 13 digit dengan cc 2)
  if (rest.length === 11) {
    return `+${cc} ${rest.slice(0, 3)} ${rest.slice(3, 7)} ${rest.slice(7)}`;
  }

  // Coba grup 3-4-3-... umum: 3 lalu sisanya per 4
  if (rest.length >= 9) {
    const parts: string[] = [rest.slice(0, 3)];
    let rem = rest.slice(3);
    while (rem.length > 4) {
      parts.push(rem.slice(0, 4));
      rem = rem.slice(4);
    }
    if (rem) parts.push(rem);
    return `+${cc} ${parts.join(' ')}`;
  }

  return `+${cc} ${rest}`;
}

/** Simpan ke user.phone: format tampilan */
export function normalizePhoneForSave(raw: string): string {
  if (!raw.trim()) return '';
  return formatPhoneDisplay(raw);
}