/** Angka dengan titik ribuan tanpa "Rp", contoh: 15000 -> "15.000" */
export function formatAngka(angka: number): string {
  return new Intl.NumberFormat("id-ID").format(angka);
}

/** Format angka ke Rupiah, contoh: 15000 -> "Rp 15.000" */
export function formatRupiah(angka: number): string {
  return "Rp " + formatAngka(angka);
}

/** Ambil angka saja dari teks, contoh: "Rp 15.000" -> 15000 */
export function keAngka(teks: string): number {
  const digit = teks.replace(/\D/g, "");
  return digit ? parseInt(digit, 10) : 0;
}

function dua(n: number): string {
  return String(n).padStart(2, "0");
}

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN_SINGKAT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/** Bagian tanggal dan jam saat ini menurut waktu Indonesia Barat (WIB). */
function bagianWib(date: Date = new Date()): Record<string, string> {
  const f = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const hasil: Record<string, string> = {};
  for (const p of f.formatToParts(date)) hasil[p.type] = p.value;
  return hasil;
}

/** Tanggal hari ini (WIB) format YYYY-MM-DD */
export function tanggalSekarang(): string {
  const p = bagianWib();
  return `${p.year}-${p.month}-${p.day}`;
}

/** Jam sekarang (WIB, 24 jam) format HH:MM:SS */
export function jamWib(): string {
  const p = bagianWib();
  return `${p.hour}:${p.minute}:${p.second}`;
}

/** "2026-11-28" -> "28 Nov" */
export function tanggalPendek(iso: string): string {
  const [, b, h] = iso.split("-").map(Number);
  if (!b || !h) return iso;
  return `${h} ${NAMA_BULAN_SINGKAT[b - 1]}`;
}

/** "2026-11-28" -> "Sabtu, 28-Nov-26" */
export function tanggalNota(iso: string): string {
  const [t, b, h] = iso.split("-").map(Number);
  if (!t || !b || !h) return iso;
  const hari = NAMA_HARI[new Date(Date.UTC(t, b - 1, h)).getUTCDay()];
  return `${hari}, ${dua(h)}-${NAMA_BULAN_SINGKAT[b - 1]}-${String(t).slice(-2)}`;
}

/** Huruf pertama tiap kata jadi kapital; huruf kapital yang sudah ada dibiarkan: "es campur QQ" -> "Es Campur QQ" */
export function kapital(teks: string): string {
  return teks.replace(/(^|[\s(\-/])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
}
