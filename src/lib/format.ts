/** Format angka ke Rupiah, contoh: 15000 -> "Rp 15.000" */
export function formatRupiah(angka: number): string {
  return "Rp " + new Intl.NumberFormat("id-ID").format(angka);
}

/** Angka dengan titik ribuan tanpa "Rp", contoh: 15000 -> "15.000" */
export function formatAngka(angka: number): string {
  return new Intl.NumberFormat("id-ID").format(angka);
}

/** "2026-11-28" -> "28-11-2026" */
export function tanggalIndo(iso: string): string {
  const [t, b, h] = iso.split("-");
  return t && b && h ? `${h}-${b}-${t}` : iso;
}

function dua(n: number): string {
  return String(n).padStart(2, "0");
}

/** Tanggal hari ini (zona waktu HP) format YYYY-MM-DD */
export function tanggalSekarang(): string {
  const d = new Date();
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

/** Jam sekarang (zona waktu HP) format HH:MM */
export function jamSekarang(): string {
  const d = new Date();
  return `${dua(d.getHours())}:${dua(d.getMinutes())}`;
}

/** Ambil angka saja dari teks, contoh: "Rp 15.000" -> 15000 */
export function keAngka(teks: string): number {
  const digit = teks.replace(/\D/g, "");
  return digit ? parseInt(digit, 10) : 0;
}
