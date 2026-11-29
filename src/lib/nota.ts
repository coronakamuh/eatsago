import { supabase } from "@/lib/supabase";
import type { JenisNota, MetodeBayar, NotaItem, NotaTersimpan } from "@/lib/tipe";

interface BarisNota {
  id: string;
  nomor: number;
  nama: string;
  tanggal: string;
  jam: string;
  jenis: JenisNota;
  metode: MetodeBayar | null;
  ongkir: number;
  dp: number;
  subtotal: number;
  total: number;
  sisa: number;
  es_nota_item: (NotaItem & { urutan: number })[] | null;
}

function ubahBaris(b: BarisNota): NotaTersimpan {
  const items = [...(b.es_nota_item ?? [])]
    .sort((x, y) => x.urutan - y.urutan)
    .map(({ nama, harga, satuan, jumlah }) => ({ nama, harga, satuan, jumlah }));
  return {
    id: b.id,
    nomor: b.nomor,
    nama: b.nama,
    tanggal: b.tanggal,
    jam: b.jam,
    jenis: b.jenis,
    metode: b.metode,
    ongkir: b.ongkir,
    dp: b.dp,
    subtotal: b.subtotal,
    total: b.total,
    sisa: b.sisa,
    items,
  };
}

/** Ambil nota (terbaru dulu), boleh dibatasi rentang tanggal. */
export async function ambilNota(
  opsi: { dari?: string; sampai?: string; batas?: number } = {}
): Promise<NotaTersimpan[]> {
  let q = supabase
    .from("es_nota")
    .select(
      "id,nomor,nama,tanggal,jam,jenis,metode,ongkir,dp,subtotal,total,sisa,es_nota_item(nama,harga,satuan,jumlah,urutan)"
    );
  if (opsi.dari) q = q.gte("tanggal", opsi.dari);
  if (opsi.sampai) q = q.lte("tanggal", opsi.sampai);
  const { data, error } = await q
    .order("tanggal", { ascending: false })
    .order("dibuat", { ascending: false })
    .limit(opsi.batas ?? 300);
  if (error) throw error;
  return ((data ?? []) as unknown as BarisNota[]).map(ubahBaris);
}

/** Semua nota (halaman demi halaman, karena database membatasi jumlah baris per permintaan). */
export async function ambilNotaLengkap(): Promise<NotaTersimpan[]> {
  const hasil: NotaTersimpan[] = [];
  const ukuran = 500;
  for (let dari = 0; ; dari += ukuran) {
    const { data, error } = await supabase
      .from("es_nota")
      .select(
        "id,nomor,nama,tanggal,jam,jenis,metode,ongkir,dp,subtotal,total,sisa,es_nota_item(nama,harga,satuan,jumlah,urutan)"
      )
      .order("nomor", { ascending: true })
      .range(dari, dari + ukuran - 1);
    if (error) throw error;
    const baris = (data ?? []) as unknown as BarisNota[];
    hasil.push(...baris.map(ubahBaris));
    if (baris.length < ukuran) break;
  }
  return hasil;
}

export async function hapusNota(id: string): Promise<void> {
  const { error } = await supabase.from("es_nota").delete().eq("id", id);
  if (error) throw error;
}

export interface PayloadNota {
  id?: string;
  nama: string;
  tanggal: string;
  jam: string;
  jenis: JenisNota;
  metode: MetodeBayar | null;
  ongkir: number;
  dp: number;
  subtotal: number;
  total: number;
  sisa: number;
  items: NotaItem[];
}

/** Simpan nota baru, atau perbarui nota lama kalau `id` diisi. */
export async function simpanNota(
  p: PayloadNota
): Promise<{ id: string; nomor: number }> {
  const { data, error } = await supabase.rpc("es_simpan_nota", { p });
  if (error) throw error;
  return data as { id: string; nomor: number };
}
