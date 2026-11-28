import { tanggalNota, tanggalPendek } from "@/lib/format";
import type { NotaTersimpan } from "@/lib/tipe";

export type Periode = "hari" | "minggu" | "bulan";

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const dua = (n: number) => String(n).padStart(2, "0");

function keDate(iso: string): Date {
  const [t, b, h] = iso.split("-").map(Number);
  return new Date(Date.UTC(t, b - 1, h));
}

function keIso(d: Date): string {
  return `${d.getUTCFullYear()}-${dua(d.getUTCMonth() + 1)}-${dua(d.getUTCDate())}`;
}

/** Rentang tanggal (dari, sampai) untuk periode yang memuat tanggal `acuan`. Minggu mulai Senin. */
export function rentang(periode: Periode, acuan: string) {
  const d = keDate(acuan);
  if (periode === "hari") {
    return { dari: acuan, sampai: acuan, label: tanggalNota(acuan) };
  }
  if (periode === "minggu") {
    const awal = new Date(d);
    awal.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const akhir = new Date(awal);
    akhir.setUTCDate(awal.getUTCDate() + 6);
    const a = keIso(awal);
    const z = keIso(akhir);
    return {
      dari: a,
      sampai: z,
      label: `${tanggalPendek(a)} - ${tanggalPendek(z)} ${akhir.getUTCFullYear()}`,
    };
  }
  const awal = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  const akhir = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  return {
    dari: keIso(awal),
    sampai: keIso(akhir),
    label: `${NAMA_BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
  };
}

/** Geser tanggal acuan satu periode ke depan (1) atau ke belakang (-1). */
export function geser(periode: Periode, acuan: string, arah: 1 | -1): string {
  const d = keDate(acuan);
  if (periode === "bulan") {
    return keIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + arah, 1)));
  }
  d.setUTCDate(d.getUTCDate() + (periode === "minggu" ? 7 : 1) * arah);
  return keIso(d);
}

export function hitungRekap(notas: NotaTersimpan[]) {
  const lunas = notas.filter((n) => n.jenis === "lunas");
  const tagihan = notas.filter((n) => n.jenis === "tagihan");
  const jumlahTotal = (a: NotaTersimpan[]) => a.reduce((t, n) => t + n.total, 0);

  const total = jumlahTotal(notas);
  const dpTagihan = tagihan.reduce((t, n) => t + n.dp, 0);
  const sisaTagihan = tagihan.reduce((t, n) => t + n.sisa, 0);

  const menu = new Map<string, { nama: string; jumlah: number; omzet: number }>();
  for (const n of notas) {
    for (const i of n.items) {
      const m = menu.get(i.nama) ?? { nama: i.nama, jumlah: 0, omzet: 0 };
      m.jumlah += i.jumlah;
      m.omzet += i.jumlah * i.harga;
      menu.set(i.nama, m);
    }
  }

  const hari = new Map<string, { tanggal: string; jumlah: number; total: number }>();
  for (const n of notas) {
    const h = hari.get(n.tanggal) ?? { tanggal: n.tanggal, jumlah: 0, total: 0 };
    h.jumlah += 1;
    h.total += n.total;
    hari.set(n.tanggal, h);
  }

  return {
    total,
    jumlah: notas.length,
    diterima: jumlahTotal(lunas) + dpTagihan,
    belumDiterima: sisaTagihan,
    lunas: { jumlah: lunas.length, total: jumlahTotal(lunas) },
    tagihan: { jumlah: tagihan.length, total: jumlahTotal(tagihan), sisa: sisaTagihan },
    cash: jumlahTotal(lunas.filter((n) => n.metode === "Cash")),
    transfer: jumlahTotal(lunas.filter((n) => n.metode === "Transfer")),
    terlaris: [...menu.values()].sort((a, b) => b.jumlah - a.jumlah).slice(0, 5),
    perHari: [...hari.values()].sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
  };
}
