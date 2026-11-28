// Label "WA" / "WhatsApp" di awal baris, dan pola nomor telepon Indonesia
const POLA_LABEL_WA = /^\s*(wa|whatsapp)\b[\s.:-]*/i;
const POLA_TELP = /(^|[^\w@])(\+?62|0)\s?8[\d\s-]{6,}/;

export interface BarisKepala {
  teks: string;
  wa: boolean;
}

/**
 * Pecah kepala nota per baris. Baris yang berisi nomor WhatsApp/telepon
 * ditandai supaya nota otomatis memberi ikon WhatsApp di depannya.
 */
export function uraiKepala(kepala: string): {
  baris: BarisKepala[];
  waBawah: string | null;
} {
  const baris = kepala
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const wa = POLA_LABEL_WA.test(b) || POLA_TELP.test(b);
      return { teks: wa ? b.replace(POLA_LABEL_WA, "") : b, wa };
    });
  const pertama = baris.find((b) => b.wa && b.teks);
  return { baris, waBawah: pertama ? pertama.teks : null };
}
