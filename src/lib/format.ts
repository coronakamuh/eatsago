/** Format angka ke Rupiah, contoh: 15000 -> "Rp 15.000" */
export function formatRupiah(angka: number): string {
  return "Rp " + new Intl.NumberFormat("id-ID").format(angka);
}

/** Ambil angka saja dari teks, contoh: "Rp 15.000" -> 15000 */
export function keAngka(teks: string): number {
  const digit = teks.replace(/\D/g, "");
  return digit ? parseInt(digit, 10) : 0;
}
