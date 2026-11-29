import { unduh } from "@/lib/ekspor";
import { kapital, tanggalNota, tanggalSekarang } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { NotaTersimpan } from "@/lib/tipe";
import { buatXlsx } from "@/lib/xlsx";
import { ambilNotaLengkap } from "@/lib/nota";

export async function cadangkan(): Promise<{ nota: number; menu: number }> {
  const [nota, menu, pengaturan] = await Promise.all([
    ambilNotaLengkap(),
    supabase.from("es_menu").select("id,nama,harga,satuan,dibuat").order("dibuat"),
    supabase.from("es_pengaturan").select("kepala,ucapan,lebar_cm").eq("id", 1).maybeSingle(),
  ]);
  if (menu.error) throw menu.error;
  if (pengaturan.error) throw pengaturan.error;
  const isi = {
    aplikasi: "Eat.Sago",
    dibuat: new Date().toISOString(),
    pengaturan: pengaturan.data,
    menu: menu.data ?? [],
    nota,
  };
  unduh(
    new Blob([JSON.stringify(isi, null, 2)], { type: "application/json" }),
    `Cadangan-EatSago-${tanggalSekarang()}.json`
  );
  return { nota: nota.length, menu: (menu.data ?? []).length };
}

export async function eksporExcel(): Promise<number> {
  const nota: NotaTersimpan[] = (await ambilNotaLengkap()).sort(
    (a, b) => a.tanggal.localeCompare(b.tanggal) || a.nomor - b.nomor
  );
  const jenis = (n: NotaTersimpan) => (n.jenis === "lunas" ? "Lunas" : "Tagihan");

  const rincian: (string | number)[][] = [];
  for (const n of nota) {
    for (const i of n.items) {
      rincian.push([
        n.nomor,
        tanggalNota(n.tanggal),
        n.jam,
        kapital(n.nama),
        kapital(i.nama),
        i.satuan,
        i.jumlah,
        i.harga,
        i.jumlah * i.harga,
      ]);
    }
  }
  const ringkas = nota.map((n) => [
    n.nomor,
    tanggalNota(n.tanggal),
    n.jam,
    kapital(n.nama),
    jenis(n),
    n.metode ?? "",
    n.subtotal,
    n.ongkir,
    n.jenis === "lunas" ? 0 : n.dp,
    n.jenis === "lunas" ? n.dp : 0,
    n.total,
    n.sisa,
  ]);

  const blob = buatXlsx([
    {
      nama: "Rincian",
      judul: ["No Nota", "Tanggal", "Jam", "Customer", "Item", "Satuan", "Qty", "Harga", "Total"],
      baris: rincian,
      lebar: [9, 20, 10, 20, 26, 9, 7, 12, 13],
      uang: [7, 8],
    },
    {
      nama: "Nota",
      judul: ["No Nota", "Tanggal", "Jam", "Customer", "Jenis", "Pembayaran", "Subtotal", "Ongkir", "DP", "Uang diterima", "Total", "Sisa"],
      baris: ringkas,
      lebar: [9, 20, 10, 20, 10, 12, 12, 10, 10, 14, 12, 10],
      uang: [6, 7, 8, 9, 10, 11],
    },
  ]);
  unduh(blob, `Rekap-EatSago-${tanggalSekarang()}.xlsx`);
  return nota.length;
}
